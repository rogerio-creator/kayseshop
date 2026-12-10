// Robôs que usam o APP DE VERDADE (loja.html) como um lojista no celular:
// cadastro com CNPJ, assistir a live, comentar no chat, comprar a peça que está "mostrando agora"
// (cor + tamanhos), trocar de peça quando a fábrica muda, tirar uma peça da sacola, escolher pagamento e enviar.
import { chromium, devices } from 'playwright-core';
const N = +(process.env.BOTS || 10), SEG = +(process.env.SEGUNDOS || 300), RODADA = process.env.RODADA || 'ui', MAQ = +(process.env.MAQUINA || 0);
const SB = 'https://fdjlzzncrxfptcptsedd.supabase.co', K = 'sb_publishable_sh9h8fFrSIjvx-MGwa9-Bg_QsT-6PQm';
const URL = 'https://rogerio-creator.github.io/kayseshop/loja.html?l=loja-teste-kayse&v=' + Date.now();
const br = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu'] });
const espera = ms => new Promise(r => setTimeout(r, ms));
const cnpj = () => Array.from({ length: 14 }, () => Math.floor(Math.random() * 10)).join('');
async function bot(i) {
  const r = { papel: 'ui', bot: MAQ * 1000 + i, ok: false, conectou_ms: null, segundos: 0, kbps: 0, perda: null, quadros: 0, erro: null, compra: null, compra_ms: null };
  const passos = [], errosJs = [];
  const ctx = await br.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errosJs.push(String(e.message).slice(0, 80)));
  pg.on('dialog', d => d.dismiss().catch(() => {}));
  const t0 = Date.now();
  try {
    await espera(i * 1500);
    await pg.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await pg.waitForSelector('#bnav', { timeout: 30000 });
    // 1) cadastro (Conta): nome, WhatsApp, cidade, CNPJ
    await pg.locator('#bnav button', { hasText: 'Conta' }).click();
    await pg.waitForSelector('#kNome', { timeout: 10000 });
    await pg.fill('#kNome', 'Boutique Robô ' + MAQ + '-' + i);
    await pg.fill('#kWpp', '(44) 9' + String(8000 + MAQ * 100 + i).padStart(4, '0') + '-' + String(1000 + i).slice(-4));
    await pg.fill('#kCid', 'Maringá / PR');
    await pg.fill('#kDoc', cnpj());
    await pg.click('#kOk'); await espera(800); passos.push('cadastro');
    const fecha = pg.locator('#sheetBg.on .sfecha button, #sheetBg.on .sheet-x').first();
    if (await fecha.count()) await fecha.click().catch(() => {});
    // 2) live
    await pg.locator('#bnav button', { hasText: 'Live' }).click();
    for (let k = 0; k < 40; k++) { if (await pg.evaluate(() => !!((()=>{try{return VW.ok}catch(e){return false}})()))) break; await espera(500); }
    r.conectou_ms = (await pg.evaluate(() => !!((()=>{try{return VW.ok}catch(e){return false}})()))) ? Date.now() - t0 : null;
    // 3) chat: nome + 1 comentário
    if (await pg.locator('#chatin').count()) {
      await pg.fill('#chatin', 'Robô ' + MAQ + '-' + i); await pg.press('#chatin', 'Enter'); await espera(300);
      await pg.fill('#chatin', ['Tem no 40?', 'Quero o azul', 'Chega até sexta?', 'Que lindo!'][i % 4]); await pg.press('#chatin', 'Enter'); passos.push('chat');
    }
    // 4) compra o que está "mostrando agora"; quando a fábrica troca a peça, compra a nova
    const compradas = new Set(); const fim = Date.now() + (SEG - 90) * 1000;
    while (Date.now() < fim && compradas.size < 3) {
      const ref = await pg.evaluate(() => { const d = [...document.querySelectorAll('.note')].find(n => /mostrando agora|primeira peça/.test(n.textContent)); return d ? d.textContent.split('·')[0].trim() : '' });
      if (ref && !compradas.has(ref)) {
        const q = pg.locator('button.btn.sm', { hasText: 'Quero' }).first();
        if (await q.count()) {
          await q.click(); await pg.waitForSelector('#sheetBg.on', { timeout: 8000 });
          const cores = pg.locator('#sheet [data-c]'); const nc = await cores.count();
          if (nc) await cores.nth(i % nc).click();
          const mais = pg.locator('#sheet [data-qp]:not([disabled])'); const nm = await mais.count();
          for (let k = 0; k < Math.min(nm, 3); k++) { await mais.nth((i + k) % nm).click(); }
          if (await pg.locator('#addB').count()) { await pg.click('#addB'); await espera(600); }
          const toast = await pg.locator('#toast').innerText().catch(() => '');
          passos.push(ref + ':' + (toast || 'ok').slice(0, 30)); compradas.add(ref);
          const ab = pg.locator('#sheetBg.on .sfecha button'); if (await ab.count()) await ab.click().catch(() => {});
        }
      }
      await espera(3000);
    }
    // 5) sacola: tira 1 peça, escolhe pagamento, envia
    const sac = pg.locator('#bnav button', { hasText: 'Carrinho' });
    if (await pg.evaluate(() => SAC.length)) {
      await sac.click(); await pg.waitForSelector('#sheetBg.on', { timeout: 8000 });
      const rm = pg.locator('#sheet [data-rm]'); if (await rm.count()) { await rm.first().click(); await espera(500); passos.push('tirou1') }
      if (await pg.locator('#sOk').count()) {
        const forma = ['boleto', 'cheque', 'cartao'][i % 3];
        await pg.click(`#sheet [data-pag="${forma}"]`); passos.push(forma);
        if (forma !== 'cartao') { const pz = ['30', '30/60', '30/60/90'][i % 3]; await pg.click(`#sheet [data-prz="${pz}"]`); passos.push(pz) }
        const tc = Date.now(); await pg.click('#sOk');
        for (let k = 0; k < 40; k++) { await espera(500); const tx = await pg.locator('#sheet').innerText().catch(() => ''); if (/Pedido|pedido enviado|nº|Recebemos|enviado/i.test(tx) && !/Enviando/.test(tx)) break }
        r.compra_ms = Date.now() - tc;
        const tx = (await pg.locator('#sheet').innerText().catch(() => '')).replace(/\s+/g, ' ');
        const err = await pg.locator('#sErr').innerText().catch(() => '');
        r.compra = (err ? 'ERRO ' + err : 'ok ' + tx.slice(0, 90));
      } else r.compra = 'não chegou no mínimo: ' + (await pg.locator('#sheet').innerText()).slice(0, 80);
    } else r.compra = 'sacola vazia';
    // 6) vídeo continuou rodando?
    r.kbps = await pg.evaluate(async () => { const v = document.getElementById('lv'); if (!v) return 0; const a = v.currentTime; await new Promise(r => setTimeout(r, 2000)); return Math.round((v.currentTime - a) * 1000) });
    r.ok = !!r.conectou_ms && /^ok/.test(r.compra || '');
  } catch (e) { r.erro = String(e.message || e).split('\n')[0].slice(0, 200) }
  r.segundos = Math.round((Date.now() - t0) / 1000);
  r.erro = [r.erro, passos.join(' > '), errosJs.length ? 'JS: ' + errosJs.slice(0, 2).join(' | ') : ''].filter(Boolean).join(' # ').slice(0, 300);
  await ctx.close().catch(() => {});
  return r;
}
const rows = (await Promise.all(Array.from({ length: N }, (_, i) => bot(i)))).map(r => ({ ...r, rodada: RODADA }));
await br.close();
console.log('ok', rows.filter(r => r.ok).length, 'de', rows.length); rows.forEach(r => console.log(JSON.stringify(r)));
await fetch(SB + '/rest/v1/carga_res', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'content-type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(rows) }).then(r => console.log('salvo', r.status));
