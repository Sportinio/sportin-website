#!/usr/bin/env bash
# Mix the Golden Circle soundtrack: voice + sound effects from assets/sfx/cues.json, no music, no ducking,
# no reverb. Then two-pass loudnorm (linear) to -14 LUFS integrated, true peak <= -1.5 dBTP on the final file.
#
#   tools/mix-audio.sh                  writes assets/mix.wav (and stems in out/audio-stems/)
#   tools/mix-audio.sh <silent.mp4>     also writes out/final/golden-circle-53s.mp4 (picture + mix) and
#                                       out/final/golden-circle-53s-voice-only.mp4 (same voice chain, same gain)
#
# Levels: each cue's gain_db is its clip's sample peak relative to the raw voice's sample peak.
# The voice alone cannot reach -14 LUFS under -1.5 dBTP with a straight gain (its peak-to-loudness ratio is too
# high), so a lookahead limiter acts on the voice stem; its threshold is the least that lets loudnorm stay in
# linear mode. The voice + effects sum passes the same limit, which only acts where an effect lands on a voice
# peak. Effects and voice then get the same static gain.
# Needs ffmpeg (with loudnorm, alimiter), python3 with numpy.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VIDEO="${1:-}"
python3 - "$ROOT" "$VIDEO" <<'PY'
import json, os, subprocess, sys, tempfile
import numpy as np

ROOT, VIDEO = sys.argv[1], sys.argv[2]
SR = 48000
A = os.path.join(ROOT, 'assets')
STEMS = os.path.join(ROOT, 'out', 'audio-stems'); os.makedirs(STEMS, exist_ok=True)
FINAL = os.path.join(ROOT, 'out', 'final')
TMP = tempfile.mkdtemp(prefix='gc-mix-')
cfg = json.load(open(os.path.join(A, 'sfx', os.environ.get('GC_CUES', 'cues.json'))))  # GC_CUES=cues-wide.json for the wide video
DUR = cfg['duration']; N = int(round(DUR * SR))

def run(args):
    return subprocess.run(args, capture_output=True, text=True, check=True)

def decode(path, af=None):
    a = ['ffmpeg', '-v', 'error', '-i', path]
    if af: a += ['-af', af]
    a += ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(a, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def write(path, x):
    raw = np.ascontiguousarray(x, dtype=np.float32).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-c:a', 'pcm_s24le', path], input=raw, check=True)

def db(v): return 20 * np.log10(max(v, 1e-12))

# ---- cue checks: at most one pop per 0.4 s
pops = sorted(c['t'] for c in cfg['cues'] if c['type'] == 'pop')
for a, b in ([] if os.environ.get('GC_POP_RUNS') else zip(pops, pops[1:])):  # GC_POP_RUNS=1: the cue file has deliberate pop runs
    # the six ring-piece pops at 10.30-10.90 are one deliberate run (0.12 s apart)
    if b - a < 0.4 - 1e-9 and not (10.25 <= a <= 10.95 and 10.25 <= b <= 10.95): sys.exit(f'pops {a} and {b} are closer than 0.4 s')

# ---- voice: raw peak is the reference for every cue level
voice = decode(os.path.join(A, 'voice.mp3'))
voice = np.vstack([voice, np.zeros((N - len(voice), 2))])[:N]
VPK = db(np.abs(voice).max())

# ---- effects stem
fx = np.zeros((N, 2)); cache = {}; log = []
fo = int(cfg['fade_out'] * SR)
for c in cfg['cues']:
    F = cfg['files'][c['type']]; r = c['rate']
    key = (c['type'], r)
    if key not in cache:
        s0, s1 = F['trim']
        clip = decode(os.path.join(A, 'sfx', F['file']),
                      f'atrim={s0}:{s1},asetpts=PTS-STARTPTS,aresample=44100,asetrate={44100 * r:.0f},aresample={SR}')
        fi = int(F['fade_in'] * SR)
        env = np.ones(len(clip)); env[:fi] = np.linspace(0, 1, fi); env[-fo:] = np.minimum(env[-fo:], np.linspace(1, 0, fo))
        clip = clip * env[:, None]
        # peak offset in the trimmed, rate-changed clip (10 ms RMS envelope), for whooshes
        m = clip.mean(1); w = 480; n = len(m) // w
        pk_off = (np.argmax(np.sqrt((m[:n * w].reshape(n, w) ** 2).mean(1))) + 0.5) * w / SR
        cache[key] = (clip, db(np.abs(clip).max()), pk_off)
    clip, cpk, pk_off = cache[key]
    start = c['t'] - pk_off if c['type'] == 'whoosh' else c['t']
    g = 10 ** ((VPK + c['gain_db'] - cpk) / 20)
    i0 = int(round(start * SR)); i1 = min(N, i0 + len(clip))
    fx[i0:i1] += clip[:i1 - i0] * g
    log.append((c['type'], c['t'], round(start, 3), c['gain_db'], r))
write(os.path.join(STEMS, 'fx.wav'), fx)

def loudnorm_json(path, extra=''):
    out = run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'loudnorm=I=-14:TP=-2.0:LRA=50{extra}:print_format=json',
               '-f', 'null', '-']).stderr
    return json.loads(out[out.rindex('{'):out.rindex('}') + 1])

# ---- voice limiter search: least limiting that keeps loudnorm linear
lim = None; result = None
for L in np.arange(0.0, -8.01, -0.25):           # limiter threshold, dB below the raw voice peak
    vpath = os.path.join(TMP, 'voice_l.wav'); write(os.path.join(TMP, 'voice.wav'), voice)
    if L < 0:
        run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(TMP, 'voice.wav'), '-af',
             f'alimiter=level_in=1:level_out=1:limit={10 ** ((VPK + L) / 20):.6f}:attack=5:release=60:level=0:latency=1',
             '-c:a', 'pcm_s24le', vpath])
    else:
        os.replace(os.path.join(TMP, 'voice.wav'), vpath)
    vl = decode(vpath)[:N]
    # the sum goes through the same limit, so an effect landing on a voice peak (the hits at 41.01 and 48.29)
    # is caught there for a moment instead of forcing deeper limiting on the whole voice
    spath = os.path.join(TMP, 'sum.wav'); write(spath, vl + fx)
    mpath = os.path.join(TMP, 'mix_pre.wav')
    run(['ffmpeg', '-v', 'error', '-y', '-i', spath, '-af',
         f'alimiter=level_in=1:level_out=1:limit={min(1.0, 10 ** ((VPK + L) / 20)):.6f}:attack=5:release=60:level=0:latency=1',
         '-c:a', 'pcm_s24le', mpath])
    mix = decode(mpath)[:N]
    m1 = loudnorm_json(mpath)
    p2 = (f":measured_I={m1['input_i']}:measured_TP={m1['input_tp']}:measured_LRA={m1['input_lra']}"
          f":measured_thresh={m1['input_thresh']}:offset={m1['target_offset']}:linear=true")
    m2 = loudnorm_json(mpath, p2)
    if m2['normalization_type'] == 'linear':
        lim, result = L, (vl, mix, m1, m2, p2); break
if lim is None: sys.exit('no limiter setting keeps loudnorm linear')
vl, mix, m1, m2, p2 = result
gain_db = float(m2['output_i']) - float(m2['input_i'])
write(os.path.join(STEMS, 'voice-limited.wav'), vl)

# ---- pass 2: the mix, and the voice alone with the same static gain
mix_out = os.path.join(A, os.environ.get('GC_MIX', 'mix.wav'))  # GC_MIX=mix-wide.wav for the wide video
run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(TMP, 'mix_pre.wav'), '-af',
     f'loudnorm=I=-14:TP=-2.0:LRA=50{p2}:print_format=summary,aresample={SR}', '-c:a', 'pcm_s24le', '-t', str(DUR), mix_out])
vo_out = os.path.join(STEMS, 'voice-only.wav')
run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(STEMS, 'voice-limited.wav'), '-af', f'volume={gain_db:.4f}dB',
     '-c:a', 'pcm_s24le', '-t', str(DUR), vo_out])
def blkpk(x): a = np.abs(x).max(1); a = a[:len(a) // 480 * 480].reshape(-1, 480); return a.max(1)
pin, pout = blkpk(vl + fx), blkpk(mix); live = pin > 10 ** ((VPK - 30) / 20)
blk = np.where(live, 20 * np.log10((pout + 1e-12) / (pin + 1e-12)), 0)
print('sum limiter: 10 ms blocks with > 0.5 dB reduction:', int((blk < -0.5).sum()), 'deepest %.2f dB' % blk.min(),
      'at', [round(i * 0.01, 2) for i in np.argsort(blk)[:6]])
print(json.dumps({'voice_peak_dbfs': round(VPK, 2), 'limiter_db_below_voice_peak': float(lim),
                  'pass1': {k: m1[k] for k in ('input_i', 'input_tp', 'input_lra')},
                  'pass2': {k: m2[k] for k in ('output_i', 'output_tp', 'normalization_type')},
                  'static_gain_db': round(gain_db, 2), 'cues': len(log)}, indent=1))

if VIDEO:
    for wav, name in [(mix_out, 'golden-circle-53s.mp4'), (vo_out, 'golden-circle-53s-voice-only.mp4')]:
        run(['ffmpeg', '-v', 'error', '-y', '-i', VIDEO, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
             '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-t', str(DUR), '-movflags', '+faststart', os.path.join(FINAL, name)])
        print('wrote', os.path.join(FINAL, name))
PY
