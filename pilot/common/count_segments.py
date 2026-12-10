"""Count render segments of a pilot project and emit parallel render ranges.

Usage: python3 count_segments.py <project_dir> [target_jobs]
Prints a JSON list of {"start": a, "end": b} (inclusive) ranges covering all
segment indices, grouped so each range goes to one parallel render job.

Segment count comes from the scene.py top-level BUILDERS / SCENES / TIMELINE
list (AST count); falls back to durations.json line count.
"""
import ast
import json
import os
import sys


def count_segments(project):
    scene_py = os.path.join(project, 'scene.py')
    with open(scene_py, encoding='utf-8') as f:
        tree = ast.parse(f.read())
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1:
            name = getattr(node.targets[0], 'id', '')
            if name in ('BUILDERS', 'SCENES', 'TIMELINE'):
                return len(node.value.elts)
    dur = os.path.join(project, 'durations.json')
    if os.path.exists(dur):
        with open(dur, encoding='utf-8') as f:
            return len(json.load(f)['lines'])
    raise SystemExit('cannot determine segment count for ' + project)


def main():
    project = sys.argv[1]
    target_jobs = int(sys.argv[2]) if len(sys.argv) > 2 else 8
    n = count_segments(project)
    group = 1  # one render job per segment (user decision 2026-12-10)
    ranges = []
    start = 0
    while start < n:
        ranges.append({'start': start, 'end': min(start + group, n) - 1})
        start += group
    print(json.dumps(ranges))


if __name__ == '__main__':
    main()
