// Pip's AI voice: Piper, a small open text-to-speech model, running in this worker so the face keeps animating.
// The voice (about 63 MB) downloads once and is kept on the phone. Nothing you say is sent anywhere.
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
const PH = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/';
const VOICES = {
  norman: 'en_US/norman/medium/en_US-norman-medium', ryan: 'en_US/ryan/medium/en_US-ryan-medium',
  alan: 'en_GB/alan/medium/en_GB-alan-medium', john: 'en_US/john/medium/en_US-john-medium',
  bryce: 'en_US/bryce/medium/en_US-bryce-medium', joe: 'en_US/joe/medium/en_US-joe-medium',
  northern: 'en_GB/northern_english_male/medium/en_GB-northern_english_male-medium',
};
importScripts(ORT + 'ort.wasm.min.js', PH + '.js');
ort.env.wasm.wasmPaths = ORT;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

let cur = null, loading = null, minId = 0, chain = Promise.resolve(), phWasm = null, phData = null;

// download once into the browser's cache storage, reporting progress
async function grab(url, onBytes) {
  let cache = null;
  try { cache = await caches.open('pip-voice-1'); const hit = await cache.match(url); if (hit) return hit.arrayBuffer(); } catch (_) {}
  const r = await fetch(url);
  if (!r.ok) throw new Error('download failed: ' + r.status);
  const total = +r.headers.get('content-length') || 0, reader = r.body.getReader(), parts = [];
  let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; onBytes && onBytes(got, total); }
  const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  try { cache && await cache.put(url, new Response(buf)); } catch (_) {}
  return buf.buffer;
}

function load(name) {
  if (cur && cur.name === name) return Promise.resolve(cur);
  if (loading && loading.name === name) return loading.p;
  const key = VOICES[name] || VOICES.bryce, seen = {};
  const prog = k => (a, b) => {
    seen[k] = [a, b || a];
    let x = 0, y = 0; for (const s in seen) { x += seen[s][0]; y += seen[s][1]; }
    postMessage({ type: 'progress', pct: Math.min(99, Math.round(x / Math.max(y, 8e7) * 100)) });
  };
  const p = (async () => {
    const [model, cfgBuf, w, d] = await Promise.all([
      grab(HF + key + '.onnx', prog('m')), grab(HF + key + '.onnx.json'),
      phWasm || grab(PH + '.wasm'), phData || grab(PH + '.data', prog('d')),
    ]);
    phWasm = w; phData = d;
    const cfg = JSON.parse(new TextDecoder().decode(cfgBuf));
    const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
    cur = { name, cfg, session };
    return cur;
  })();
  loading = { name, p };
  p.catch(() => {}).finally(() => { if (loading && loading.p === p) loading = null; });
  return p;
}

// text -> phoneme ids, using espeak-ng compiled to WebAssembly
function phonemes(text, cfg) {
  return new Promise((res, rej) => {
    let ids = null;
    createPiperPhonemize({
      print: s => { try { ids = JSON.parse(s).phoneme_ids; } catch (_) {} },
      printErr: () => {},
      wasmBinary: phWasm,
      getPreloadedPackage: () => phData,
      locateFile: u => (u.endsWith('.wasm') ? PH + '.wasm' : PH + '.data'),
    }).then(m => {
      m.callMain(['-l', cfg.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
      ids && ids.length ? res(ids) : rej(new Error('no phonemes'));
    }, rej);
  });
}

async function speak(d) {
  const v = await load(d.voice), inf = v.cfg.inference || {};
  const ids = await phonemes(d.text, v.cfg);
  const feeds = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? .667, (inf.length_scale ?? 1) / (d.speed || 1), inf.noise_w ?? .8]), [3]),
  };
  if (v.cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
  const out = await v.session.run(feeds);
  const sr = v.cfg.audio.sample_rate, pcm = new Float32Array(out.output.data);
  if (!d.outRate) return { pcm, rate: sr };
  // Resample with a Lanczos filter, stretched by the depth factor. Played back at the device's rate this sounds
  // slower and deeper, without the grit that simple speed-up/slow-down adds.
  return { pcm: normalize(lanczos(pcm, sr, d.outRate)), rate: d.ctxRate };
}
function lanczos(x, from, to, a = 3) {
  const ratio = from / to, n = Math.floor(x.length / ratio), y = new Float32Array(n);
  const sc = Math.min(1, 1 / ratio);                      // widen the filter when shrinking, to avoid aliasing
  const reach = Math.ceil(a / sc), PI = Math.PI;
  for (let i = 0; i < n; i++) {
    const t = i * ratio, c = Math.floor(t);
    let sum = 0, ws = 0;
    for (let k = c - reach + 1; k <= c + reach; k++) {
      if (k < 0 || k >= x.length) continue;
      const dd = (t - k) * sc;
      if (Math.abs(dd) >= a) continue;
      const w = dd === 0 ? 1 : (a * Math.sin(PI * dd) * Math.sin(PI * dd / a)) / (PI * PI * dd * dd);
      sum += x[k] * w; ws += w;
    }
    y[i] = ws ? sum / ws : 0;
  }
  return y;
}
function normalize(y) {
  let m = 0; for (let i = 0; i < y.length; i++) m = Math.max(m, Math.abs(y[i]));
  if (m > 0) { const g = Math.min(4, .89 / m); for (let i = 0; i < y.length; i++) y[i] *= g; }
  return y;
}

onmessage = ({ data: d }) => {
  if (d.type === 'cancel') { minId = d.id + 1; return; }
  if (d.type === 'load') {
    load(d.voice).then(() => postMessage({ type: 'ready' }), e => postMessage({ type: 'error', msg: String((e && e.message) || e) }));
    return;
  }
  if (d.type === 'say') {             // one sentence at a time, in order; skip anything cancelled while waiting
    chain = chain.then(async () => {
      if (d.id < minId) return;
      try {
        const a = await speak(d);
        if (d.id < minId) return;
        postMessage({ type: 'audio', id: d.id, seq: d.seq, pcm: a.pcm, rate: a.rate }, [a.pcm.buffer]);
      } catch (e) { postMessage({ type: 'audio', id: d.id, seq: d.seq, error: String((e && e.message) || e) }); }
    });
  }
};
