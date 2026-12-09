"""Generate per-line narration with Edge TTS (id-ID-ArdiNeural) and measure
durations. Runs inside GitHub Actions (Edge TTS websocket is blocked on the VM).
Usage: python3 tts.py <project_dir>
Reads narration.txt, writes audio/line-XX.mp3 + durations.json in project_dir.
Also asks edge-tts for word-boundary subtitles (line-XX.vtt) and stores the
per-word timings in durations.json as lines[i].words = [{w, s, e}, ...]
(seconds, relative to the line start) for karaoke-style subtitles.
"""
import json
import os
import re
import subprocess
import sys

VOICE = 'id-ID-ArdiNeural'

_CUE = re.compile(r'(\d+):(\d+):(\d+)\.(\d+)\s*-->\s*(\d+):(\d+):(\d+)\.(\d+)')


def _ts(h, m, s, ms):
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms.ljust(3, '0')[:3]) / 1000.0


def parse_vtt_words(path):
    """Parse an edge-tts .vtt file into [{w, s, e}] word timings (seconds)."""
    words = []
    if not os.path.exists(path):
        return words
    with open(path, encoding='utf-8') as f:
        text = f.read()
    for block in re.split(r'\n\s*\n', text):
        lines = [ln.strip() for ln in block.strip().splitlines() if ln.strip()]
        cue_i = None
        for i, ln in enumerate(lines):
            if '-->' in ln:
                cue_i = i
                break
        if cue_i is None:
            continue
        m = _CUE.search(lines[cue_i])
        if not m:
            continue
        g = m.groups()
        start = _ts(g[0], g[1], g[2], g[3])
        end = _ts(g[4], g[5], g[6], g[7])
        payload = ' '.join(lines[cue_i + 1:]).strip()
        # edge-tts cues are normally a single word; split defensively and
        # distribute the cue span across tokens by character length.
        toks = payload.split()
        if not toks:
            continue
        weights = [len(t) + 1 for t in toks]
        tot = float(sum(weights))
        acc = start
        for tok, wgt in zip(toks, weights):
            dur = (end - start) * (wgt / tot)
            words.append({'w': tok, 's': round(acc, 3), 'e': round(acc + dur, 3)})
            acc += dur
    return words


def main():
    project = sys.argv[1]
    npath = os.path.join(project, 'narration.txt')
    lines = []
    with open(npath, encoding='utf-8') as f:
        for raw in f:
            t = raw.strip()
            if t:
                lines.append(t)
    adir = os.path.join(project, 'audio')
    os.makedirs(adir, exist_ok=True)
    out = []
    for i, text in enumerate(lines):
        mp3 = os.path.join(adir, 'line-%02d.mp3' % i)
        vtt = os.path.join(adir, 'line-%02d.vtt' % i)
        cmd = ['edge-tts', '--voice', VOICE, '--text', text, '--write-media', mp3,
               '--write-subtitles', vtt]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError('edge-tts failed on line %d: %s' % (i, res.stderr[-1000:]))
        dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                              '-of', 'json', mp3], capture_output=True, text=True)
        d = float(json.loads(dur.stdout)['format']['duration'])
        words = parse_vtt_words(vtt)
        out.append({'text': text, 'file': 'audio/line-%02d.mp3' % i, 'duration': d,
                    'words': words})
        print('line %02d: %.2fs (%d words)  %s' % (i, d, len(words), text))
    with open(os.path.join(project, 'durations.json'), 'w', encoding='utf-8') as f:
        json.dump({'voice': VOICE, 'lines': out}, f, ensure_ascii=False, indent=1)
    print('TOTAL narration: %.2fs over %d lines' % (sum(x['duration'] for x in out), len(out)))


if __name__ == '__main__':
    main()
