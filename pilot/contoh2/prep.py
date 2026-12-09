"""Contoh 2 prep: download verified free-license footage from Wikimedia
Commons, normalize each clip to its narration-line duration at 1920x1080/30,
render the 1-2 word chapter cards, and record per-clip license metadata
(fetched live from the Commons API) into prep.json + licenses.json.
Usage: python3 prep.py <project_dir>   (run after tts.py)
"""
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request

PROJECT = os.path.abspath(sys.argv[1])
FONT = os.path.expanduser('~/.fonts/Poppins-ExtraBold.ttf')
W, H, FPS = 1920, 1080, 30

# line_index -> (file page title, direct url, start offset seconds)
FOOTAGE = {
    9: ('File:Oregon Coast Odyssey- FPV Drone Captures Stunning Ocean Views.webm',
        'https://upload.wikimedia.org/wikipedia/commons/4/40/Oregon_Coast_Odyssey-_FPV_Drone_Captures_Stunning_Ocean_Views.webm', 6),
    10: ('File:Oregon Coast Odyssey- FPV Drone Captures Stunning Ocean Views.webm',
         'https://upload.wikimedia.org/wikipedia/commons/4/40/Oregon_Coast_Odyssey-_FPV_Drone_Captures_Stunning_Ocean_Views.webm', 48),
    12: ('File:Scuba diver with fish - kanagawa - 2025 march 21.webm',
         'https://upload.wikimedia.org/wikipedia/commons/3/31/Scuba_diver_with_fish_-_kanagawa_-_2025_march_21.webm', 4),
    13: ('File:Tropical Fish Banner Fish on Coral Reef.webm',
         'https://upload.wikimedia.org/wikipedia/commons/2/24/Tropical_Fish_Banner_Fish_on_Coral_Reef.webm', 3),
    17: ('File:Aurelia sp. swimming - MBA.webm',
         'https://upload.wikimedia.org/wikipedia/commons/5/5f/Aurelia_sp._swimming_-_MBA.webm', 2),
    22: ('File:Phantom Jellyfish Off of the Melchior Islands.webm',
         'https://upload.wikimedia.org/wikipedia/commons/2/23/Phantom_Jellyfish_Off_of_the_Melchior_Islands.webm', 0),
    23: ('File:Lobed comb jelly swimming - MBA.webm',
         'https://upload.wikimedia.org/wikipedia/commons/c/ce/Lobed_comb_jelly_swimming_-_MBA.webm', 2),
    27: ('File:Autonomous landers, Observing the deepest places on Earth.WebM',
         'https://upload.wikimedia.org/wikipedia/commons/3/37/Autonomous_landers%2C_Observing_the_deepest_places_on_Earth.WebM', 15),
    28: ('File:Fish-Food-in-the-Deep-Sea-Revisiting-the-Role-of-Large-Food-Falls-pone.0096016.s003.ogv',
         'https://upload.wikimedia.org/wikipedia/commons/9/90/Fish-Food-in-the-Deep-Sea-Revisiting-the-Role-of-Large-Food-Falls-pone.0096016.s003.ogv', 5),
    35: ('File:Autonomous landers, Observing the deepest places on Earth.WebM',
         'https://upload.wikimedia.org/wikipedia/commons/3/37/Autonomous_landers%2C_Observing_the_deepest_places_on_Earth.WebM', 75),
}

CARDS = ['ANGKA GILA', 'TURUN PERLAHAN', 'DUNIA LAIN', 'PELAJARAN BESAR']
CARD_DUR = 1.4


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError('cmd failed: %s\n%s' % (' '.join(cmd[:4]), res.stderr[-2000:]))
    return res


def strip_html(s):
    return re.sub(r'<[^>]+>', '', s or '').strip()


def license_info(title):
    api = ('https://commons.wikimedia.org/w/api.php?action=query&titles=%s'
           '&prop=imageinfo&iiprop=url%%7Cextmetadata&format=json'
           % urllib.parse.quote(title))
    req = urllib.request.Request(api, headers={'User-Agent': 'MusePilot/1.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.load(r)
    pages = data['query']['pages']
    page = next(iter(pages.values()))
    ii = (page.get('imageinfo') or [{}])[0]
    em = ii.get('extmetadata') or {}
    return {
        'title': title,
        'license': (em.get('LicenseShortName') or {}).get('value', 'UNKNOWN'),
        'license_url': (em.get('LicenseUrl') or {}).get('value', ''),
        'artist': strip_html((em.get('Artist') or {}).get('value', '')),
        'page': ii.get('descriptionurl', ''),
        'source_url': ii.get('url', ''),
    }


def main():
    with open(os.path.join(PROJECT, 'durations.json'), encoding='utf-8') as f:
        durs = [l['duration'] for l in json.load(f)['lines']]
    outdir = os.path.join(PROJECT, 'out', 'scenes')
    os.makedirs(outdir, exist_ok=True)
    rawdir = os.path.join(PROJECT, 'footage_raw')
    os.makedirs(rawdir, exist_ok=True)

    cache = {}
    licenses = []
    footage = {}
    for line_idx, (title, url, offset) in sorted(FOOTAGE.items()):
        if url not in cache:
            local = os.path.join(rawdir, 'src-%02d' % len(cache) + os.path.splitext(url.split('/')[-1])[1].split('?')[0])
            print('downloading', url)
            req = urllib.request.Request(url, headers={'User-Agent': 'MusePilot/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r, open(local, 'wb') as f:
                while True:
                    chunk = r.read(1 << 20)
                    if not chunk:
                        break
                    f.write(chunk)
            cache[url] = local
            info = license_info(title)
            licenses.append(info)
        dur = durs[line_idx] + 0.35
        out = os.path.join(outdir, 'foot-L%02d.mp4' % line_idx)
        run(['ffmpeg', '-y', '-stream_loop', '-1', '-ss', str(offset), '-i', cache[url],
             '-t', '%.3f' % dur, '-vf',
             'scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,fps=%d,format=yuv420p' % (W, H, W, H, FPS),
             '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', out])
        footage[str(line_idx)] = {'file': 'out/scenes/foot-L%02d.mp4' % line_idx, 'duration': dur}
        print('footage line %d -> %.2fs' % (line_idx, dur))

    cards = {}
    for text in CARDS:
        slug = text.lower().replace(' ', '-')
        out = os.path.join(outdir, 'card-%s.mp4' % slug)
        run(['ffmpeg', '-y', '-f', 'lavfi', '-i',
             'color=c=0x0A3556:s=%dx%d:r=%d:d=%.2f' % (W, H, FPS, CARD_DUR),
             '-vf', "drawtext=fontfile='%s':text='%s':fontsize=118:fontcolor=white:"
                    "x=(w-text_w)/2:y=(h-text_h)/2-14,"
                    "drawbox=x=(w-420)/2:y=(h/2)+62:w=420:h=6:color=0xFFC93C:t=fill" % (FONT, text),
             '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out])
        cards[text] = {'file': 'out/scenes/card-%s.mp4' % slug, 'duration': CARD_DUR}
        print('card', text)

    with open(os.path.join(PROJECT, 'prep.json'), 'w', encoding='utf-8') as f:
        json.dump({'footage': footage, 'cards': cards}, f, indent=1)
    with open(os.path.join(PROJECT, 'licenses.json'), 'w', encoding='utf-8') as f:
        json.dump(licenses, f, indent=1, ensure_ascii=False)
    print('prep done. licenses recorded:', len(licenses))


if __name__ == '__main__':
    main()
