// Teste de carga da live KAYSE SHOP (LiveKit). Roda no GitHub Actions.
// papel=pub: transmite um vídeo falso 720p na sala "loja-carga-teste".
// papel=bots: abre N espectadores na mesma sala e mede conexão, kbps e perda.
import { chromium } from 'playwright-core';
if (process.env.PAPEL === 'bots' && (process.env.RODADA || '').startsWith('ui')) { await import('./ui.mjs'); process.exit(0) }
const SALA = (process.env.RODADA || '').startsWith('ui') ? 'loja-teste-kayse' : 'carga-teste';
const papel = process.env.PAPEL, N = +(process.env.BOTS || 20), SEG = +(process.env.SEGUNDOS || 300) + (process.env.PAPEL === 'pub' ? 90 : 0);
const RODADA = process.env.RODADA || 'teste', MAQ = +(process.env.MAQUINA || 0);
const SB = 'https://fdjlzzncrxfptcptsedd.supabase.co', K = 'sb_publishable_sh9h8fFrSIjvx-MGwa9-Bg_QsT-6PQm';
const br = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu'] });
const pg = await br.newPage();
pg.on('console', m => console.log('[pg]', m.text()));
await pg.setContent('<html><body><canvas id=c width=1280 height=720></canvas></body></html>');
await pg.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/livekit-client@2/dist/livekit-client.umd.js' });
const COMPRA = RODADA.startsWith('compra');
const res = await pg.evaluate(async ({ papel, N, SEG, SB, K, MAQ, COMPRA, SALA }) => {
  const LK = window.LivekitClient, espera = ms => new Promise(r => setTimeout(r, ms));
  const tok = async (pub, id) => (await fetch(SB + '/functions/v1/lk-token', { method: 'POST', headers: { 'content-type': 'application/json', apikey: K }, body: JSON.stringify({ slug: SALA, publicar: pub, id }) })).json();
  if (papel === 'pub') {
    const c = document.getElementById('c'), x = c.getContext('2d'); let f = 0;
    setInterval(() => { f++; x.fillStyle = `hsl(${f % 360},70%,45%)`; x.fillRect(0, 0, 1280, 720); x.fillStyle = '#fff'; x.font = 'bold 90px sans-serif'; x.fillText('KAYSE AO VIVO ' + f, 60, 380); for (let i = 0; i < 40; i++) { x.fillStyle = `hsl(${(f * 7 + i * 30) % 360},80%,60%)`; x.fillRect((f * 9 + i * 97) % 1280, (i * 53 + f * 3) % 720, 60, 60) } }, 33);
    const t = await tok(true, 'fabrica');
    const room = new LK.Room({ dynacast: true });
    await room.connect(t.url, t.token);
    const track = c.captureStream(30).getVideoTracks()[0];
    await room.localParticipant.publishTrack(track, { simulcast: true, videoEncoding: { maxBitrate: 1_500_000, maxFramerate: 30 }, videoSimulcastLayers: [LK.VideoPresets.h360, LK.VideoPresets.h180] });
    console.log('publicando');
    let picos = 0; const t0 = Date.now();
    while (Date.now() - t0 < SEG * 1000) { await espera(10000); picos = Math.max(picos, room.remoteParticipants.size); console.log('espectadores na sala:', room.remoteParticipants.size); }
    await room.disconnect();
    return [{ papel: 'pub', bot: 0, ok: true, segundos: SEG, quadros: picos }];
  }
  const bots = [];
  for (let i = 0; i < N; i++) {
    bots.push((async () => {
      const r = { papel: 'bot', bot: MAQ * 1000 + i, ok: false, conectou_ms: null, segundos: 0, kbps: 0, perda: 0, erro: null, compra: null, compra_ms: null };
      try {
        await espera(i * 300);
        const t = await tok(false, 'bot-' + MAQ + '-' + i), t0 = Date.now();
        const room = new LK.Room({ adaptiveStream: false, dynacast: false });
        let sub = null;
        room.on(LK.RoomEvent.TrackSubscribed, (tr, pub) => { if (tr.kind === 'video') { sub = tr; r.conectou_ms = Date.now() - t0; try { pub.setVideoQuality(LK.VideoQuality.HIGH) } catch (e) {} } });
        await room.connect(t.url, t.token, { autoSubscribe: true });
        const ini = Date.now();
        let b0 = null, bt0 = 0, perdidos = 0, recebidos = 0;
        if (COMPRA) (async () => {
          await espera(60000 - i * 300);
          const par = i % 2 === 0, itens = par ? [{ id: 1, tam: 'M' }, { id: 1, tam: 'M' }, { id: 2, tam: 'G' }] : [{ id: 2, tam: 'P' }, { id: 8, tam: 'U' }];
          const wpp = '4499' + String(MAQ).padStart(2, '0') + String(i).padStart(5, '0');
          const tc = Date.now();
          try {
            const rr = await fetch(SB + '/rest/v1/rpc/shop_pedir_sacola', { method: 'POST', headers: { 'content-type': 'application/json', apikey: K }, body: JSON.stringify({ p_slug: 'loja-teste-kayse', p_itens: itens, p_nome: 'Robô teste ' + MAQ + '-' + i, p_wpp: wpp, p_end: 'TESTE DE CARGA', p_forma: 'boleto' }) });
            const tx = await rr.text(); r.compra_ms = Date.now() - tc;
            r.compra = (par ? 'disputa:' : 'livre:') + (rr.ok ? 'ok ' + tx.slice(0, 60) : 'erro ' + tx.slice(0, 120));
          } catch (e) { r.compra = 'falha ' + String(e.message || e).slice(0, 100) }
        })();
        while (Date.now() - ini < (SEG - 20) * 1000) {
          await espera(5000);
          if (!sub) continue;
          const st = await sub.receiver.getStats();
          st.forEach(s => { if (s.type === 'inbound-rtp' && s.kind === 'video') { if (b0 === null) { b0 = s.bytesReceived; bt0 = Date.now() } r.kbps = Math.round((s.bytesReceived - b0) * 8 / Math.max(1, Date.now() - bt0)); perdidos = s.packetsLost || 0; recebidos = s.packetsReceived || 0 } });
        }
        r.segundos = Math.round((Date.now() - ini) / 1000); r.perda = recebidos ? +(100 * perdidos / (perdidos + recebidos)).toFixed(2) : null;
        r.ok = !!sub && r.kbps > 50;
        if (!sub) r.erro = 'não recebeu vídeo';
        await room.disconnect();
      } catch (e) { r.erro = String(e.message || e).slice(0, 280) }
      return r;
    })());
  }
  return Promise.all(bots);
}, { papel, N, SEG, SB, K, MAQ, COMPRA, SALA });
await br.close();
const rows = res.map(r => ({ ...r, rodada: RODADA }));
const ok = rows.filter(r => r.ok).length;
console.log(papel, 'ok', ok, 'de', rows.length, JSON.stringify(rows.slice(0, 3)));
await fetch(SB + '/rest/v1/carga_res', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'content-type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(rows) }).then(r => console.log('salvo', r.status));
