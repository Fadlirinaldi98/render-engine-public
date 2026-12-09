"""Assemble final video from rendered segments.

Reads in project_dir:
  config.json   {width, height, fps, watermark, music_volume, out_name}
  scenes.json   [{file, duration, line}]   (written by scene.py / prep.py)
  durations.json (optional, from tts.py)
  overlays.json (optional) [{scene, text, size, y, color, offset, dur}]
  music.json    (optional synth score)
Writes out/<out_name>.mp4 with narration + music mixed, burned-in ASS
subtitles (Poppins Bold), big-number overlays and a small watermark.
Usage: python3 assemble.py <project_dir>
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.expanduser('~/.fonts')
POPPINS_BOLD = os.path.join(FONT_DIR, 'Poppins-Bold.ttf')
POPPINS_XBOLD = os.path.join(FONT_DIR, 'Poppins-ExtraBold.ttf')


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError('cmd failed: %s\n%s' % (' '.join(cmd[:3]), res.stderr[-2500:]))
    return res


def esc_drawtext(text):
    return (text.replace('\\', '\\\\').replace(':', '\\:')
            .replace("'", "\\'").replace('%', '\\%'))


def ass_time(t):
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return '%d:%02d:%05.2f' % (h, m, s)


def ass_escape(text):
    return text.replace('\\', '').replace('{', '').replace('}', '').replace('\n', ' ')


def fallback_words(line):
    """Distribute a line's words across its duration by character length.
    Used when TTS word timings are unavailable."""
    toks = line['text'].split()
    d = float(line.get('duration', 0)) or 3.0
    if not toks:
        return []
    weights = [len(t) + 1 for t in toks]
    tot = float(sum(weights))
    out = []
    acc = 0.0
    for tok, wgt in zip(toks, weights):
        dur = d * (wgt / tot)
        out.append({'w': tok, 's': acc, 'e': acc + dur})
        acc += dur
    return out


def main():
    project = sys.argv[1]
    with open(os.path.join(project, 'config.json')) as f:
        cfg = json.load(f)
    W, H, FPS = cfg['width'], cfg['height'], cfg['fps']
    with open(os.path.join(project, 'scenes.json')) as f:
        scenes = json.load(f)['scenes']
    total = sum(s['duration'] for s in scenes)
    starts = []
    acc = 0.0
    for s in scenes:
        starts.append(acc)
        acc += s['duration']
    outdir = os.path.join(project, 'out')
    os.makedirs(outdir, exist_ok=True)
    tmp = os.path.join(project, 'tmp_assemble')
    os.makedirs(tmp, exist_ok=True)

    # ---- 1. concat video segments (re-encode to exact canvas/fps)
    listf = os.path.join(tmp, 'vlist.txt')
    with open(listf, 'w') as f:
        for s in scenes:
            f.write("file '%s'\n" % os.path.abspath(os.path.join(project, s['file'])))
    vcat = os.path.join(tmp, 'video.mp4')
    run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', listf,
         '-vf', 'scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,fps=%d,format=yuv420p' % (W, H, W, H, FPS),
         '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-an', vcat])

    # ---- 2. narration track aligned to scenes (silence where line is null)
    dur_path = os.path.join(project, 'durations.json')
    narr_wav = None
    lines = []
    if os.path.exists(dur_path):
        with open(dur_path, encoding='utf-8') as f:
            lines = json.load(f)['lines']
        seg_files = []
        for i, s in enumerate(scenes):
            seg = os.path.join(tmp, 'nseg%02d.wav' % i)
            d = s['duration']
            if s.get('line') is not None:
                src = os.path.join(project, lines[s['line']]['file'])
                run(['ffmpeg', '-y', '-i', src, '-af',
                     'apad=whole_dur=%.3f,atrim=0:%.3f,aresample=44100' % (d, d),
                     '-ac', '2', seg])
            else:
                run(['ffmpeg', '-y', '-f', 'lavfi', '-i',
                     'anullsrc=r=44100:cl=stereo', '-t', '%.3f' % d, seg])
            seg_files.append(seg)
        nlist = os.path.join(tmp, 'nlist.txt')
        with open(nlist, 'w') as f:
            for seg in seg_files:
                f.write("file '%s'\n" % os.path.abspath(seg))
        narr_wav = os.path.join(tmp, 'narration.wav')
        run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', nlist,
             '-c:a', 'pcm_s16le', narr_wav])

    # ---- 3. music / sfx track via synth
    music_wav = None
    music_json = os.path.join(project, 'music.json')
    if os.path.exists(music_json):
        music_wav = os.path.join(tmp, 'music.wav')
        run(['python3', os.path.join(HERE, 'synth.py'), music_json, music_wav, '%.2f' % total])

    # ---- 4. mix audio
    mix_wav = os.path.join(tmp, 'mix.wav')
    mvol = float(cfg.get('music_volume', 0.16))
    if narr_wav and music_wav:
        run(['ffmpeg', '-y', '-i', narr_wav, '-i', music_wav,
             '-filter_complex',
             '[1:a]volume=%.3f[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=0[a]' % mvol,
             '-map', '[a]', mix_wav])
    elif narr_wav:
        mix_wav = narr_wav
    elif music_wav:
        run(['ffmpeg', '-y', '-i', music_wav, '-af', 'volume=%.3f' % float(cfg.get('music_volume', 0.9)), mix_wav])
    else:
        run(['ffmpeg', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '%.3f' % total, mix_wav])

    # ---- 5. subtitles (ASS, Poppins Bold) — sentence mode or karaoke mode
    vf = []
    if lines:
        ass_path = os.path.join(tmp, 'subs.ass')
        karaoke = cfg.get('subtitle_mode') == 'karaoke'
        with open(ass_path, 'w', encoding='utf-8') as f:
            f.write('[Script Info]\nScriptType: v4.00+\nPlayResX: %d\nPlayResY: %d\n\n' % (W, H))
            f.write('[V4+ Styles]\n')
            f.write('Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n')
            if karaoke:
                ksize = int(cfg.get('karaoke_size', 118))
                kmv = int(cfg.get('karaoke_margin_v', 620))
                koutline = int(cfg.get('karaoke_outline', max(6, ksize // 14)))
                f.write('Style: Karaoke,Poppins,%d,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,%d,0,2,40,40,%d,1\n\n'
                        % (ksize, koutline, kmv))
            else:
                font_size = cfg.get('subtitle_size', 56)
                margin_v = cfg.get('subtitle_margin_v', 120)
                f.write('Style: Main,Poppins,%d,&H00FFFFFF,&H000000FF,&H00101010,&H64000000,-1,0,0,0,100,100,0,0,1,4,0,2,60,60,%d,1\n\n' % (font_size, margin_v))
            f.write('[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
            for i, s in enumerate(scenes):
                if s.get('line') is None:
                    continue
                line = lines[s['line']]
                if karaoke:
                    words = line.get('words') or fallback_words(line)
                    for w in words:
                        gs = starts[i] + float(w['s'])
                        ge = starts[i] + max(float(w['e']), float(w['s']) + 0.14)
                        txt = '{\\fscx135\\fscy135\\t(0,160,\\fscx100\\fscy100)}%s' % ass_escape(w['w'])
                        f.write('Dialogue: 0,%s,%s,Karaoke,,0,0,0,,%s\n'
                                % (ass_time(gs), ass_time(ge), txt))
                else:
                    txt = line['text'].replace('\n', ' ')
                    f.write('Dialogue: 0,%s,%s,Main,,0,0,0,,%s\n' % (ass_time(starts[i]), ass_time(starts[i] + s['duration']), txt))
        vf.append("ass='%s':fontsdir='%s'" % (ass_path, FONT_DIR))

    # ---- 6. big overlays + watermark (drawtext)
    ov_path = os.path.join(project, 'overlays.json')
    if os.path.exists(ov_path):
        with open(ov_path, encoding='utf-8') as f:
            overlays = json.load(f)
        for ov in overlays:
            st = starts[ov['scene']] + float(ov.get('offset', 0))
            en = starts[ov['scene']] + float(ov.get('dur', scenes[ov['scene']]['duration']))
            color = ov.get('color', 'white')
            vf.append("drawtext=fontfile='%s':text='%s':fontsize=%d:fontcolor=%s:borderw=%d:bordercolor=black@0.55:x=(w-text_w)/2:y=h*%.3f:enable='between(t,%.2f,%.2f)'"
                      % (POPPINS_XBOLD, esc_drawtext(ov['text']), int(ov['size']), color,
                         max(3, int(ov['size']) // 18), float(ov.get('y', 0.16)), st, en))
    wm = cfg.get('watermark', '')
    if wm:
        wm_size = cfg.get('watermark_size', 34)
        vf.append("drawtext=fontfile='%s':text='%s':fontsize=%d:fontcolor=white@0.5:x=w-text_w-28:y=26"
                  % (POPPINS_BOLD, esc_drawtext(wm), wm_size))

    # ---- 7. final encode
    out_path = os.path.join(outdir, cfg['out_name'])
    cmd = ['ffmpeg', '-y', '-i', vcat, '-i', mix_wav]
    if vf:
        fc = os.path.join(tmp, 'filters.txt')
        with open(fc, 'w') as f:
            f.write('[0:v]' + ','.join(vf) + '[v]')
        cmd += ['-filter_complex_script', fc, '-map', '[v]', '-map', '1:a']
    else:
        cmd += ['-map', '0:v', '-map', '1:a']
    cmd += ['-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out_path]
    run(cmd)
    print('FINAL:', out_path, 'total duration %.2fs, %d scenes' % (total, len(scenes)))


if __name__ == '__main__':
    main()
