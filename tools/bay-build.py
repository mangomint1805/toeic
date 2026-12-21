"""Tạo data/bay.js + audio/bay/*.mp3 cho trang Luyện bẫy (bay.html) từ tools/bay-src.js.
Dùng: python3 tools/bay-build.py [thư_mục_model_kokoro]   (không có thư mục model thì chỉ tạo data/bay.js)
Audio chỉ tạo lại khi lời thoại đổi (mã băm trong audio/bay/hash.json)."""
import sys, os, json, hashlib, subprocess, tempfile, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.loads(subprocess.check_output(['node', '-e', 'const s=require(process.argv[1]);console.log(JSON.stringify({T:s.TRAPS,U:s.UNITS}))', os.path.join(ROOT, 'tools/bay-src.js')]))
cnt, jobs, out = {}, {}, []
bags = {3: [], 4: []}
rng = random.Random(2212)
for u in S['U']:
    p = u['p']; cnt[p] = cnt.get(p, 0) + 1; uid = '%d-%02d' % (p, cnt[p]); r = {'id': uid, 'p': p}
    for k in ('scene', 'title', 'text', 'vi'):
        if k in u: r[k] = u[k]
    r['qs'] = []
    for q in u['qs']:
        n = len(q['o'])
        if not bags[n]: bags[n] = rng.sample(range(n), n)      # vị trí đáp án đúng rải đều A–D
        a = bags[n].pop(); wrong = q['o'][1:]; rng.shuffle(wrong); o = wrong[:a] + [q['o'][0]] + wrong[a:]
        d = {'a': a, 'o': o}
        for k in ('q', 'vi'):
            if k in q: d[k] = q[k]
        r['qs'].append(d)
    o = r['qs'][0]['o']
    if p == 1: jobs[uid] = [[u['v'], 'ABCD'[i] + '.', .25] if j == 0 else [u['v'], x[0], .8] for i, x in enumerate(o) for j in (0, 1)]
    if p == 2: jobs[uid] = [[u['v'][0], u['qs'][0]['q'], .9]] + [[u['v'][1], 'ABC'[i] + '.', .25] if j == 0 else [u['v'][1], x[0], .8] for i, x in enumerate(o) for j in (0, 1)]
    if p in (3, 4): r['lines'] = [[x[1], x[2]] for x in u['lines']]; jobs[uid] = [[x[0], x[1], .45] for x in u['lines']]
    out.append(r)
with open(os.path.join(ROOT, 'data/bay.js'), 'w', encoding='utf-8') as f:
    f.write('/* Tạo tự động từ tools/bay-src.js bằng tools/bay-build.py — sửa ở file nguồn. */\nwindow.BAY=' + json.dumps({'traps': S['T'], 'units': out}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(cnt, 'câu:', sum(len(u['qs']) for u in out))
if len(sys.argv) < 2: sys.exit()
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
d = os.path.join(ROOT, 'audio/bay'); os.makedirs(d, exist_ok=True)
hp = os.path.join(d, 'hash.json'); H = json.load(open(hp)) if os.path.exists(hp) else {}
for k, lines in jobs.items():
    h = hashlib.md5(json.dumps(lines).encode()).hexdigest()[:12]; mp3 = os.path.join(d, k + '.mp3')
    if H.get(k) == h and os.path.exists(mp3): continue
    parts, sr = [np.zeros(7200, dtype='float32')], 24000
    for v, t, gap in lines:
        s, sr = K.create(t, voice=v, speed=0.92, lang='en-gb' if v[0] == 'b' else 'en-us')
        parts += [s, np.zeros(int(sr * gap), dtype='float32')]
    fd, wav = tempfile.mkstemp(suffix='.wav'); os.close(fd)
    try:
        sf.write(wav, np.concatenate(parts), sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-b:a', '56k', mp3], check=True)
    finally: os.remove(wav)
    H[k] = h; json.dump(H, open(hp, 'w'), indent=0, sort_keys=True); print(k, flush=True)
