/* KAYSE SHOP LIVE: o mesmo app do KAYSE SHOP + cadastro da peça pela voz na live.
   Só carrega quando o app é aberto pelo link do LIVE (live.html). */
(()=>{if(window.__ksLive)return;window.__ksLive=1;
const st=document.createElement('style');st.textContent="\n.fpb{position:absolute;right:10px;bottom:100%;display:inline-flex;align-items:center;gap:7px;min-height:46px;padding:0 16px!important;border-radius:23px!important;font-size:14px!important}\n.fpb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}\n.fpb.on{background:#EA3369!important;border-color:#EA3369!important}\n#fpl{position:fixed;left:50%;top:44%;width:min(84vw,400px);transform:translate(-50%,-50%);opacity:0;visibility:hidden;z-index:62;background:none;border:0;color:#fff;font:inherit;text-align:center;padding:10px;cursor:pointer;transition:opacity .25s,visibility .25s}\n#fpl.on{opacity:1;visibility:visible}\n#fpl b{display:block;font-size:24px;line-height:1.15;overflow-wrap:anywhere}#fpl span{display:block;font-size:17px;font-weight:600;margin-top:5px}\n#fpl strong{display:block;font-size:50px;font-weight:900;letter-spacing:-1px;line-height:1.1;margin-top:5px;color:#A59EFF}\n#fpl small{display:block;font-size:16px;font-weight:700;margin-top:4px}\n#fpl b,#fpl span,#fpl small{text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 14px rgba(0,0,0,.8)}\n#fpl strong{text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 16px rgba(0,0,0,.75),0 0 26px rgba(140,133,255,.8)}\n#fpl :empty{display:none}#fpl strong,#fpl span,#fpl small{white-space:nowrap}\n#fpl i{display:inline-block;font-style:normal;white-space:pre}\n#fpl.on i{animation:fpvoa .45s calc(var(--n)*16ms) cubic-bezier(.2,.9,.25,1.15) both}\n#fpl.sai i{animation:fpvai .4s calc(var(--n)*14ms) ease-in both}\n@keyframes fpvoa{0%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(2.4);opacity:0;filter:blur(5px)}45%{opacity:1}100%{transform:none;opacity:1;filter:none}}\n@keyframes fpvai{to{transform:translate(calc(var(--x)*.5),-130px) rotate(var(--r));opacity:0}}\n#fpi{position:fixed;left:10px;right:10px;top:calc(104px + env(safe-area-inset-top));z-index:63;max-width:500px;margin:auto;display:none}#fpi.on{display:block}\n#fpi input{background:rgba(18,18,20,.95)!important;border-color:#8C85FF;padding-right:52px}\n#fpi>button{position:absolute;right:2px;top:2px;width:44px;height:44px;background:none;border:0;color:#fff;font-size:17px}\n#fpi p{margin:6px 4px 0;font-size:13px;color:#fff;display:flex;flex-wrap:wrap;gap:6px}#fpi p span{background:rgba(18,18,20,.92);border-radius:11px;padding:7px 11px;font-size:14px;font-weight:700}\n.fpfal{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.1)}.fpfal img,.fpfal .ph{width:56px;height:70px;border-radius:10px;object-fit:cover;background:#2a2a30;flex:none}\n.fpfal div{flex:1;min-width:0}.fpfal b{display:block}.fpfal small{opacity:.7}\n@media (prefers-reduced-motion:reduce){#fpl.on i,#fpl.sai i{animation:none}}\n";document.head.appendChild(st);
/* a fala compara com as peças já cadastradas da loja */
const CAD={get l(){return (typeof P!=='undefined'?P:[]).map(p=>[String(p.ref).toUpperCase(),p.nome,+p.valor])},some(f){return this.l.some(f)},find(f){return this.l.find(f)}};
const N={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,meia:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900,mil:1000};
const sem=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const DEC=/^\d[\d.]*[.,]\d{2}$/,isN=t=>t in N||/^[a-z]{0,3}\d[\d.,]*$/.test(t);
// lê números seguidos a partir de i: "vinte trinta quarenta" = [20,30,40]; "cinquenta e nove e noventa" = [59,90]
function nums(k,i,ref){const g=[];let cur=null,last=0;const fim=()=>{if(cur!==null)g.push(String(cur));cur=null};
  for(;i<k.length;i++){const t=k[i];
    if(t==="e"&&i+1<k.length&&isN(k[i+1])&&(cur!==null||g.length))continue;
    if(/^(reais|real)$/.test(t)&&!ref){fim();last=0;continue}
    if(!isN(t))break;
    if(!(t in N)){if(ref&&g.length&&DEC.test(t)&&!/^\d{1,3}(\.\d{3})+$/.test(t))break;fim();g.push(t);continue}
    const n=N[t];
    if(n===1000){if(cur!==null&&cur<1000&&cur>0)cur*=1000;else{fim();cur=1000}last=1000;continue}
    const mag=n>=100?100:n>=20?10:1,cabe=cur!==null&&n>0&&(n>=100?last===1000:n>=10?last>=100:last>=10);
    if(cabe)cur+=n;else{fim();cur=n}
    last=n>=10&&n<20?1:n===0?0:mag}
  fim();return{g,i}}
function preco(g){if(!g.length)return null;let a=g[0];
  if(DEC.test(a))a=a.replace(/[.,](?=\d{3})/g,"").replace(",",".");else{a=a.replace(/\D/g,"");if(!g[1]&&/^\d{2,3}(90|95|99)$/.test(a))a=String(+a/100);if(g[1]&&/^\d{1,2}$/.test(g[1]))a+="."+g[1].padStart(2,"0")}
  const v=parseFloat(a);return v>0?v:null}
const FILL=new Set("gente olha pessoal meninas essa esse esta este isso isto aqui e uma um o a os as agora peca temos entao com vamos de da do na no linda lindo ai ta ela ele que".split(" "));
function entende(txt){
  const raw=txt.replace(/r\$\s*/gi," valor ").replace(/\d+(?:[.,]\d+)+/g,t=>/^\d{1,3}(\.\d{3})+(,\d{2})?$|^\d+[.,]\d{2}$/.test(t)?t:t.replace(/^(.*?)[.,](\d{1,3}[.,]\d{2})$/,(m,a,b)=>/[.,]/.test(a)||a.length>3?a.replace(/[.,]/g,' ')+' '+b.replace(/[.,]/,' '):m.replace(/[.,]/g,' '))).match(/[\p{L}]*\d[\d.,]*\d|[\p{L}]*\d|[\p{L}]+/gu)||[],k=raw.map(sem);
  let sobra=[];let r=k.findIndex(t=>/^(referencia|referencias|ref)$/.test(t)),ref="",p=null,fimR=-1,ini=k.length,pi=-1;
  if(r>=0){ini=r;let i=r+1;while(i<k.length&&/^(e|numero|a|eh)$/.test(k[i]))i++;
    const q=nums(k,i,true);let g=q.g.map(x=>x.replace(/[.,]/g,""));fimR=q.i;
    if(/^reai?s?l?$/.test(k[q.i]||"")&&g.length>1)p=preco([g.pop(),...(k[q.i+1]==="e"&&isN(k[q.i+2]||"")?nums(k,q.i+2).g:[])]);
    for(let n=g.length-1;n>0;n--){const c=g.slice(0,n).join("");if(CAD.some(x=>x[0]===c)&&!CAD.some(x=>x[0]===g.join(""))){if(p===null)p=preco(g.slice(n));g=g.slice(0,n);break}}
    sobra=g}
  for(let i=0;i<k.length;i++){if(/^(preco|precos|valor|valores|por|custa|custo|custando|sai|saindo|fica|apenas)$/.test(k[i])){let j=i+1;while(j<k.length&&/^(e|de|por|so|apenas|valor|a|eh)$/.test(k[j]))j++;
      if(j<k.length&&isN(k[j])){p=preco(nums(k,j).g);pi=i;break}}}
  if(p===null&&pi<0){for(let i=Math.max(fimR,0);i<k.length;i++)if(isN(k[i])&&(DEC.test(k[i])||(r>=0&&i>=fimR&&!(k[i]==="um"||k[i]==="uma")))){p=preco(nums(k,i).g);pi=i;break}}
  /* sem a palavra preço: 90, 95 ou 99 no fim são centavos. Na dúvida, o preço fica vazio e o app pergunta. */
  const junta=()=>sobra.join("").toUpperCase(),C=/^(90|95|99)$/,n=sobra.length;
  if(p===null&&!CAD.some(x=>x[0]===junta())){const u=sobra[n-1]||"",v=sobra[n-2]||"";
    if(n>=3&&C.test(u)&&/^\d{2,3}$/.test(v)){p=+(v+"."+u);sobra=sobra.slice(0,-2)}
    else if(n>=2&&/^\d{2,3}(90|95|99)$/.test(u)){p=+u/100;sobra=sobra.slice(0,-1)}
    else if(n===1&&/^\d{4,}\d{2}(90|95|99)$/.test(u)&&u.length>=8){p=+u.slice(-4)/100;sobra=[u.slice(0,-4)]}}
  ref=junta();
  if(pi>=0&&pi<ini)ini=pi;
  let w=raw.slice(0,ini);const limpa=w=>{while(w.length&&FILL.has(sem(w[0])))w=w.slice(1);while(w.length&&FILL.has(sem(w[w.length-1])))w=w.slice(0,-1);return w};
  w=limpa(w);if(!w.length&&r>=0)w=limpa(raw.slice(fimR,pi>fimR?pi:undefined).filter(x=>!isN(sem(x))&&!/^(reais|real)$/i.test(x)));
  let nome=w.slice(-5).join(" ");nome=nome.charAt(0).toUpperCase()+nome.slice(1);
  const c=CAD.find(x=>x[0]===ref);
  return c?{nome:c[1],ref,preco:c[2],cad:true}:{nome,ref,preco:p,cad:false}}


/* ---------- tamanhos falados: "uma P", "uma P e uma M", "duas 38", "tamanho 36 38 40", "tamanho único" ---------- */
const QTD={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5};
const LET={p:'P',pp:'PP',m:'M',g:'G',gg:'GG',xg:'XG',eg:'EG',xgg:'XGG',egg:'EGG',pe:'P',eme:'M',ge:'G',gege:'GG',unico:'U',unica:'U',u:'U'};
function tamanhos(txt){const w=txt.replace(/r\$\s*/gi,' ').split(/[\s,;.!?]+/).filter(Boolean);const k=w.map(sem);const out={},usado=new Set();
  const ehTam=(i,num)=>{const t=k[i];if(t===undefined)return null;if(t==='g'&&k[i+1]==='g'){usado.add(i+1);return 'GG'}if(t in LET&&!(t==='u'&&!num))return LET[t];if(num&&/^\d{2}$/.test(t)&&+t>=30&&+t<=60)return t;return null};
  for(let i=0;i<k.length;i++){if(usado.has(i))continue;const t=k[i];
    if(/^(tamanho|tamanhos|tam|numero|numeracao|numeros)$/.test(t)){usado.add(i);let j=i+1;while(j<k.length){if(k[j]==='e'||k[j]==='de'){usado.add(j);j++;continue}const q=QTD[k[j]];const s=ehTam(q?j+1:j,true);if(!s)break;if(q)usado.add(j);usado.add(q?j+1:j);out[s]=(out[s]||0)+(q||1);j+=q?2:1}i=j-1;continue}
    if(t in QTD&&!/^(referencia|ref)$/.test(k[i-1]||'')){const s=ehTam(i+1,true);if(s){usado.add(i);usado.add(i+1);out[s]=(out[s]||0)+QTD[t];i++}continue}
    if(w[i]===w[i].toUpperCase()&&/^(P|PP|M|G|GG|XG|EG|XGG)$/.test(w[i])&&!/^(referencia|ref)$/.test(k[i-1]||'')){usado.add(i);out[w[i]]=(out[w[i]]||0)+1}}
  return {tam:out,resto:w.filter((_,i)=>!usado.has(i)).join(' ')}}
const ORD=['U','PP','P','M','G','GG','XG','XGG','EG','EGG'],ordena=a=>a.slice().sort((x,y)=>{const ix=ORD.indexOf(x),iy=ORD.indexOf(y);if(ix>=0||iy>=0)return (ix<0?99:ix)-(iy<0?99:iy);return +x-+y});
const lerTudo=t=>{const z=tamanhos(t),o=entende(z.resto);o.tam=z.tam;if(!o.cad&&/^(preco|precos|valor|por|custa|reais|real|tamanho)\b/.test(sem(o.nome||'')))o.nome='';return o};
/* ---------- tela ---------- */
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>';
const L=document.createElement('button');L.id='fpl';L.setAttribute('aria-label','Corrigir a peça falada');L.innerHTML='<b></b><span></span><strong></strong><small></small>';
const I=document.createElement('div');I.id='fpi';I.innerHTML='<input class="inp" id="fpt" autocomplete="off" enterkeyhint="done" aria-label="Fale a peça" placeholder="Vestido floral referência 2030 uma P preço 89,90"><button aria-label="Fechar">✕</button><p></p>';
document.body.append(L,I);const T=I.querySelector('input'),D=I.querySelector('p');
let ult=null,tm,ts,at,falta=null,ouv=false,ac='',corta;
const some=()=>{clearTimeout(tm);clearTimeout(ts);L.classList.remove('on','sai')};
const vaiEmbora=()=>{L.classList.add('sai');ts=setTimeout(some,480)};
let nl=0;const voa=(e,t)=>{e.textContent='';e.setAttribute('aria-label',t);for(const c of t){const i=document.createElement('i'),g=Math.random()*6.28,d=170+Math.random()*130;i.textContent=c;i.style.cssText=`--n:${nl++};--x:${Math.round(Math.cos(g)*d)}px;--y:${Math.round(Math.sin(g)*d)}px;--r:${Math.round(Math.random()*240-120)}deg`;e.append(i)}};
const txTam=t=>{const k=ordena(Object.keys(t||{}));return k.length?k.map(x=>(t[x]>1?t[x]+' ':'')+(x==='U'?'Único':x)).join(' · '):''};
function letreiro(o){ult=o;const [b,s,p,m]=L.children;b.textContent=o.nome||'';nl=0;voa(s,o.ref?'Ref. '+o.ref:'');voa(p,o.preco==null?'':kaMoney(o.preco));m.textContent=txTam(o.tam);some();void L.offsetWidth;L.classList.add('on');tm=setTimeout(vaiEmbora,5600)}
const barra=on=>{I.classList.toggle('on',on);if(!on)T.blur()};
const lido=()=>{const o=falta?{...falta,...(falta.precisa==='preco'?{preco:entende('preço '+T.value).preco}:{tam:tamanhos('tamanho '+T.value).tam})}:lerTudo(T.value);D.innerHTML='';if(!o.ref&&o.preco==null)return o;
  for(const [a,b] of [['Ref.',o.ref||'...'],['Preço',o.preco==null?'...':kaMoney(o.preco)],['Tamanhos',txTam(o.tam)||(o.cad?'do cadastro':'...')]]){const e=document.createElement('span');e.textContent=a+' '+b;D.append(e)}return o};
const pronto=o=>o.cad||(o.ref&&o.preco!=null&&Object.keys(o.tam||{}).length);
function pede(o,q){falta={...o,precisa:q};T.value='';ac='';barra(true);D.textContent='Ref. '+o.ref+' anotada. Agora fale '+(q==='preco'?'só o preço.':'os tamanhos (ex.: uma P e uma M).');T.placeholder=q==='preco'?'89,90':'uma P e uma M'}
/* foto: o quadro do vídeo no momento em que ela fala */
function quadro(){const v=document.querySelector('#lvslot video');if(!v||!v.videoWidth)return null;const M=1080,k=Math.min(1,M/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r(b),'image/jpeg',.82))}
const FK=()=>'kshop_faladas_'+(ME&&ME.id);
const faladas=()=>{try{return JSON.parse(localStorage.getItem(FK())||'[]')}catch(e){return []}};
const anota=(id,ref)=>{try{const a=faladas().filter(x=>x.id!==id);a.unshift({id,ref,t:Date.now(),live:ME.ao_vivo_desde||null});localStorage.setItem(FK(),JSON.stringify(a.slice(0,300)))}catch(e){}};
async function cadastra(o,foto){const p=P.find(x=>String(x.ref).toUpperCase()===String(o.ref).toUpperCase());const tam=o.tam||{};
  if(p){/* já existe: só soma os tamanhos falados */
    if(Object.keys(tam).length){const cur=(await kaFetch('/rest/v1/shop_produtos?select=estoque,tamanhos&id=eq.'+p.id))[0]||{};const est={...(cur.estoque||p.estoque||{})};const ts=String(cur.tamanhos||p.tamanhos||'').split(',').map(s=>s.trim()).filter(Boolean);
      for(const [k,q] of Object.entries(tam)){est[k]=(+est[k]||0)+q;if(!ts.includes(k))ts.push(k)}const r=await kaPatch('shop_produtos?id=eq.'+p.id,{estoque:est,tamanhos:ordena(ts).join(','),ativo:true});Object.assign(p,r[0])}
    return p}
  const est={};for(const [k,q] of Object.entries(tam))est[k]=q;
  const b={loja_id:ME.id,ref:String(o.ref).toUpperCase(),nome:o.nome||String(o.ref),valor:o.preco,tamanhos:ordena(Object.keys(est)).join(','),estoque:est,ativo:true};
  const r=await kaPost('shop_produtos',b);const np=r[0];P.unshift(np);anota(np.id,np.ref);
  if(foto)foto.then(async bl=>{if(!bl)return;try{const u=await fotoUp(bl);const q=await kaPatch('shop_produtos?id=eq.'+np.id,{foto:u});Object.assign(np,q[0]);if(tab!=='live')render()}catch(_){}});
  return np}
let ocupado=false;
let pend=null;
const avisa=(t,q)=>{pend={t:t.trim(),at:Date.now()};falta=null;T.value='';barra(true);D.textContent='Ouvi: "'+t.trim()+'". Faltou '+q+'. Toque em Falar peça e fale tudo de uma vez: peça, referência, tamanho e preço.'};
async function usa(t){if(ocupado)return true;
  /* se a fala anterior ficou incompleta (ex.: faltou o preço), junta com esta */
  if(!falta&&pend&&Date.now()-pend.at<30000&&!lerTudo(t).ref)t=pend.t+' '+t;pend=null;const o=falta?{...falta,...(falta.precisa==='preco'?{preco:entende('preço '+t).preco}:{tam:tamanhos('tamanho '+t).tam})}:lerTudo(t);
  if(!o.ref&&o.preco==null){toast(t.trim()?'Não entendi. Fale a referência.':'Não ouvi nada. Tente de novo.');return false}
  /* tudo de uma vez: sem perguntar em partes */
  if(!o.cad){if(!o.ref){avisa(t,'a referência');return true}
    if(o.preco==null){avisa(t,'o preço');return true}
    if(!Object.keys(o.tam||{}).length){falta=null;barra(false);letreiro(o);return true}}
  falta=null;barra(false);const foto=o.cad&&!Object.keys(o.tam||{}).length?null:quadro();
  if(o.cad){const p=P.find(x=>String(x.ref).toUpperCase()===o.ref);if(p){o.nome=p.nome;o.preco=+p.valor}}
  letreiro(o);ocupado=true;
  try{const p=await cadastra(o,foto);await lvMostra(p.id);toast(o.cad?(Object.keys(o.tam||{}).length?'Tamanhos somados na '+p.ref:'Peça '+p.ref+' no ar'):'Peça '+p.ref+' cadastrada e no ar')}
  catch(e){toast('Não cadastrou: '+e.message)}finally{ocupado=false}
  return true}
T.addEventListener('input',()=>{clearTimeout(at);const o=lido();if(o.ref||o.preco!=null||falta)at=setTimeout(()=>usa(T.value),pronto(o)?1400:4000)});
T.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(at);usa(T.value)}});
I.querySelector('button').onclick=()=>{clearTimeout(at);falta=null;barra(false);if(ouv&&dit)dit.stop()};
/* ---------- voz: Deepgram (se a chave estiver no aparelho) ou a voz do próprio celular ---------- */
let dit=null,semServidor=false;
const pinta=()=>{const b=document.querySelector('.fpb');if(b){b.classList.toggle('on',ouv);b.lastChild.textContent=ouv?'Ouvindo...':'Falar peça'}};
const fim=t=>{ouv=false;pinta();clearTimeout(corta);if(!I.classList.contains('on'))return;if(t!=null)T.value=t;if(!T.value.trim()){D.textContent='Não peguei a voz. Toque em Falar peça de novo, ou use o microfone do teclado.';return}usa(T.value).then(ok=>{if(!ok)barra(false)})};
function deepgram(){let rec=null,pedacos=[],ctx=null,vigia=0;return{start:async()=>{const a=LV.stream&&LV.stream.getAudioTracks()[0];let s,cl=null;if(a&&a.readyState==='live'){cl=a.clone();cl.enabled=true;s=new MediaStream([cl])}else s=await navigator.mediaDevices.getUserMedia({audio:true});
      const tp=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(x=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x))||'';rec=new MediaRecorder(s,tp?{mimeType:tp}:{});pedacos=[];
      rec.ondataavailable=e=>{if(e.data&&e.data.size)pedacos.push(e.data)};
      rec.onstop=async()=>{clearInterval(vigia);try{ctx&&ctx.close()}catch(e){}s.getTracks().forEach(x=>x.stop());const bl=new Blob(pedacos,{type:rec.mimeType||'audio/webm'});D.textContent='Entendendo a fala...';
        try{await kaRefresh();const r=await fetch(KA_URL+'/functions/v1/voz',{method:'POST',headers:{Authorization:'Bearer '+KA.s.access_token,apikey:KA_KEY,'Content-Type':bl.type},body:bl});
          const j=await r.json().catch(()=>({}));if(!r.ok||j.erro){if(/voz_nao_configurada|not found|404/i.test(j.erro||j.message||String(r.status)))semServidor=true;throw new Error(j.erro||j.message||('erro '+r.status))}fim(j.texto||'')}
        catch(e){fim('');D.textContent='Não consegui entender ('+e.message+'). Tente de novo ou use o microfone do teclado.'}};
      rec.start(250);
      /* para sozinho quando ela termina de falar: 2 s de silêncio depois da fala */
      try{const C=window.AudioContext||window.webkitAudioContext;ctx=new C();if(ctx.state==='suspended')ctx.resume();const an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(s).connect(an);const buf=new Float32Array(an.fftSize);let falou=false,quieto=0,t0=Date.now();
        vigia=setInterval(()=>{an.getFloatTimeDomainData(buf);let q=0;for(const v of buf)q+=v*v;const rms=Math.sqrt(q/buf.length);if(rms>0.035){falou=true;quieto=0}else if(falou){quieto+=100;if(quieto>=2000&&Date.now()-t0>2500&&rec.state!=='inactive')rec.stop()}},100)}catch(e){}
    },stop:()=>{if(rec&&rec.state!=='inactive')rec.stop()}}}
function celular(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;let r=null,txt='',erro='',vivo=false,tenta=0,t0=0;
  const novo=()=>{r=new SR();r.lang='pt-BR';r.interimResults=true;r.continuous=false;
    r.onstart=()=>{vivo=true};r.onerror=x=>{erro=x.error};
    r.onresult=x=>{txt=[...x.results].map(a=>a[0].transcript).join(' ');T.value=(ac+' '+txt).trim();lido();if(x.results[x.results.length-1].isFinal&&pronto(lido()))r.stop()};
    r.onend=()=>{vivo=false;if(!txt.trim()&&tenta<2&&Date.now()-t0<7000&&erro!=='not-allowed'){tenta++;erro='';setTimeout(()=>{try{r.start()}catch(x){fim(null)}},300);return}fim(null)}};
  return{start:async()=>{if(!r)novo();txt='';erro='';tenta=0;t0=Date.now();try{r.start()}catch(x){try{r.abort()}catch(y){}novo();r.start()}},stop:()=>{tenta=9;if(r&&vivo)r.stop()}}}
window.falarPeca=async()=>{if(ouv){dit&&dit.stop();return}
  clearTimeout(at);some();if(!I.classList.contains('on')){falta=null;T.placeholder='Vestido floral referência 2030 uma P preço 89,90'}T.value='';ac='';barra(true);
  dit=window.MediaRecorder&&!semServidor?deepgram():celular();
  if(!dit){D.textContent='Toque no microfone do teclado e fale a peça.';T.focus();return}
  D.textContent=falta?(falta.precisa==='preco'?'Pode falar o preço.':'Pode falar os tamanhos.'):'Pode falar: peça, referência, tamanhos e preço.';ouv=true;pinta();
  try{await dit.start();corta=setTimeout(()=>dit&&dit.stop(),10000)}catch(e){ouv=false;pinta();dit=null;D.textContent='O microfone não abriu ('+(e.error||e.message||e)+'). Use o microfone do teclado ou digite.';T.focus()}};
/* botão na live, em cima da lista de peças */
const lay0=lvLayout;lvLayout=function(){lay0.apply(this,arguments);const ov=document.querySelector('.lvov');if(!ov){barra(false);some();return}
  const b=document.createElement('button');b.className='lbtn fpb';b.innerHTML=MIC+'<span></span>';b.onclick=falarPeca;ov.appendChild(b);pinta()};
/* controle Bluetooth: frente = Falar peça, trás = próxima peça da live */
let kp=-1,kt=0;
addEventListener('keydown',ev=>{if(!document.querySelector('.fpb')||ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey)return;
  const k=ev.key,el=document.activeElement,digit=el&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el&&el.isContentEditable;
  const fr=/^(PageDown|MediaPlayPause|AudioVolumeUp)$/.test(k)||!digit&&/^(ArrowRight|ArrowDown|Enter| |\.|b|B)$/.test(k);
  const tr=/^(PageUp|AudioVolumeDown)$/.test(k)||!digit&&/^(ArrowLeft|ArrowUp)$/.test(k);
  if(!fr&&!tr)return;ev.preventDefault();if(Date.now()-kt<400)return;kt=Date.now();
  if(fr){falarPeca();return}
  const ids=LVL();const l=ids.length?ids.map(i=>P.find(p=>p.id===i)).filter(Boolean):P.filter(p=>p.ativo);if(!l.length)return;kp=(kp+1)%l.length;const p=l[kp];letreiro({nome:p.nome,ref:p.ref,preco:+p.valor});lvMostra(p.id)},true);
/* corrigir pelo letreiro */
L.onclick=()=>{some();const o=ult;if(!o)return;const p=P.find(x=>String(x.ref).toUpperCase()===String(o.ref).toUpperCase());if(p){formProd(p.id);return}};
/* ---------- Produtos: lista "Faladas na live" ---------- */
function faladasAbrir(){const a=faladas().map(x=>({...x,p:P.find(p=>p.id===x.id)})).filter(x=>x.p);
  const dia=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const grupos={};a.forEach(x=>{const g=x.live?'Live de '+dia(x.live):'Live';(grupos[g]=grupos[g]||[]).push(x)});
  sheet('<div style="font-weight:800;font-size:19px;margin-bottom:6px">Faladas na live</div><div class="note" style="margin-bottom:8px">Peças cadastradas pela voz. Toque para conferir ou corrigir.</div>'+(a.length?Object.entries(grupos).map(([g,l])=>'<div class="lbl" style="margin-top:12px">'+esc(g)+' · '+l.length+' peças</div>'+l.map(x=>'<div class="fpfal" data-id="'+x.p.id+'">'+(x.p.foto?'<img alt="" src="'+esc(x.p.foto)+'">':'<span class="ph"></span>')+'<div><b>'+esc(x.p.ref)+' · '+esc(x.p.nome)+'</b><small>'+kaMoney(x.p.valor)+' · '+esc(x.p.tamanhos||'sem tamanho')+' · '+new Date(x.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'</small></div><button class="btn ghost" style="min-height:40px">Corrigir</button></div>').join('')).join(''):'<p class="note">Nenhuma peça falada ainda.</p>'));
  document.querySelectorAll('.fpfal').forEach(e=>e.querySelector('button').onclick=()=>{fechar();setTimeout(()=>formProd(+e.dataset.id),250)})}
window.faladasAbrir=faladasAbrir;
/* em Produtos, logo abaixo de "+ Novo produto": Faladas na live e a voz */
const ren0=render;render=function(){ren0.apply(this,arguments);if(tab!=='prods')return;const v=$('view');if(!v||v.querySelector('#fprow'))return;const n=faladas().filter(x=>P.some(p=>p.id===x.id)).length;
  const row=document.createElement('div');row.id='fprow';row.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin:12px 0';
  const b=document.createElement('button');b.id='fpbt';b.className='btn';b.style.flex='1';b.textContent='Faladas na live ('+n+')';b.onclick=faladasAbrir;
  row.append(b);
  const nv=[...v.querySelectorAll('button')].find(x=>/Novo produto/.test(x.textContent));const alvo=nv&&nv.parentElement!==v?nv.parentElement:nv;if(alvo)alvo.after(row);else v.prepend(row)};
try{if(typeof ME!=='undefined'&&ME)render()}catch(e){}
})();
