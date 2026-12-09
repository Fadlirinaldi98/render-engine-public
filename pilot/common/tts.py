"""Generate per-line narration with Edge TTS (id-ID-ArdiNeural) and measure
durations. Runs inside GitHub Actions (Edge TTS websocket is blocked on the VM).
Usage: python3 tts.py <project_dir>
Reads narration.txt, writes audio/line-XX.mp3 + durations.json in project_dir.
"""
import json
import os
import subprocess
import sys

VOICE = 'id-ID-ArdiNeural'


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
        cmd = ['edge-tts', '--voice', VOICE, '--text', text, '--write-media', mp3]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError('edge-tts failed on line %d: %s' % (i, res.stderr[-1000:]))
        dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                              '-of', 'json', mp3], capture_output=True, text=True)
        d = float(json.loads(dur.stdout)['format']['duration'])
        out.append({'text': text, 'file': 'audio/line-%02d.mp3' % i, 'duration': d})
        print('line %02d: %.2fs  %s' % (i, d, text))
    with open(os.path.join(project, 'durations.json'), 'w', encoding='utf-8') as f:
        json.dump({'voice': VOICE, 'lines': out}, f, ensure_ascii=False, indent=1)
    print('TOTAL narration: %.2fs over %d lines' % (sum(x['duration'] for x in out), len(out)))


if __name__ == '__main__':
    main()
