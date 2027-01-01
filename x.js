
const G=(k)=>{try{return JSON.parse(localStorage[k])}catch{return null}};
const ses=()=>G('ses');
const api=async(u,b)=>{const r=await fetch(u,{method:b?'POST':'GET',headers:{authorization:ses()?.token||''},body:b&&JSON.stringify(b)}),d=await r.json();if(!r.ok)throw Error(d.error);return d};
const svg=d=>`<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const K={home:'M3 11l9-8 9 8v10H3z',list:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',cup:'M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v4M8 20h8',gem:'M6 3h12l4 6-10 12L2 9zM2 9h20',rbx:'M7 3l14 4-4 14L3 17zM10 10l4 1-1 4-4-1z',star:'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',tic:'M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z',chat:'M4 4h16v12H9l-5 4z',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c0-4 3-6 7-6s7 2 7 6'};
const chibi=(n,c='')=>`<img class="chibi ${c}" src="c${n}.webp" alt="">`;
const _apply=apply;apply=d=>{d.products=d.products.filter(p=>!['Website','Roblox'].includes(p.cat));const s=d.settings;if(/website/i.test(s.title))s.title='Top up game dan joki akun';if(/website/i.test(s.about))s.about='Zavskyy Intelegens melayani top up dan joki akun game. Pesan lewat WhatsApp.';_apply(d)};
const _render=render;render=()=>{_render();$('cats').insertAdjacentHTML('beforeend',`<div class="card prod soon" aria-disabled="true"><img src="ic3.jpg" alt=""><em>Coming Soon</em><span class="glass"><b>Joki Roblox</b><span>Segera hadir</span></span></div>`);$('lain').hidden=$('grid').hidden=true};
const _list=list;list=i=>{_list(i);const c=D.posters[i].cat;$('body').querySelector('img').remove();$('body').querySelectorAll('.pick').forEach(b=>b.insertAdjacentHTML('afterbegin',svg(/Member|BP|Pass/.test(b.textContent)?K.tic:c==='Robux'?K.rbx:/Diamond/.test(c)?K.gem:K.star)))};
const _cart=cart;cart=()=>{_cart();const a=$('body').querySelector('a.stick');if(!a){$('body').insertAdjacentHTML('beforeend',chibi(4));return}
$('body').insertAdjacentHTML('afterbegin',chibi(2,'mini'));
if(!ses()||ses().r!=='user'){a.insertAdjacentHTML('beforebegin','<p><a href="login.html">Login</a> untuk memakai voucher dan masuk leaderboard.</p>');return}
a.insertAdjacentHTML('beforebegin','<input id="vc" placeholder="Kode voucher"><button id="vb">Pakai voucher</button><p id="vm" role="status"></p>');
$('vb').onclick=()=>api('/api/order',{items:C,code:$('vc').value,preview:1}).then(r=>$('vm').textContent=`Diskon Rp${r.disc.toLocaleString('id-ID')}. Bayar ${rp(r.total)}`).catch(x=>$('vm').textContent=x.message);
a.onclick=async v=>{v.preventDefault();try{const r=await api('/api/order',{items:C,code:$('vc').value});location.href=wa(`Halo, saya mau pesan (kode ${r.oid}):\n- ${r.items.join('\n- ')}\nTotal: ${rp(r.total)}\nID: ${$('uid').value}`)}catch(x){$('vm').textContent=x.message}}};
const _sg=suggest;suggest=()=>{_sg();if($('pr').querySelector('p'))$('pr').insertAdjacentHTML('afterbegin',chibi(4,'mini'))};$('pq').oninput=suggest;
async function board(){$('dr').close();open_('<h2>Leaderboard pembelian</h2>'+chibi(3,'mini')+'<div id="lb">Memuat...</div>');try{const L=await api('/api/board');$('lb').innerHTML=L.map(([u,n],i)=>`<div class="row"><b>${i+1}. ${e(u)}</b><span>${n} pembelian</span></div>`).join('')||'<p>Belum ada pembelian yang dikonfirmasi.</p>'}catch{$('lb').textContent='Leaderboard belum bisa dimuat.'}}
const row=(ic,t,f)=>`<button data-f="${f}">${svg(K[ic])}${t}</button>`;
$('ham').onclick=()=>{$('dr').innerHTML=`<div class="row"><b>Zavskyy Intelegens</b><button data-f="x" aria-label="Tutup">✕</button></div>
<details open><summary>Utama</summary>${row('home','Beranda','go(\'title\')')}${row('list','Price List','go(\'katalog\')')}</details>
<details open><summary>Layanan</summary>${D?D.posters.map((p,i)=>row(p.cat==='Robux'?'rbx':/Diamond/.test(p.cat)?'gem':'star',e(p.title),`list(${i})`)).join(''):''}<button disabled>${svg(K.rbx)}Joki Roblox <small>Coming Soon</small></button></details><hr>
${row('cup','Leaderboard','board()')}<hr>
<details><summary>Bantuan</summary>${row('chat','WhatsApp CS',"open($('wa').href)")}${row('chat','TikTok',"open($('tt').href)")}</details>
${row('user',ses()?'Akun: '+(ses().r==='owner'?'saya':e(ses().u)):'Login / Daftar',"location.href='login.html'")}`;$('dr').showModal()};
$('dr').onclick=v=>{const b=v.target.closest('[data-f]');if(b){const f=b.dataset.f;$('dr').close();if(f!=='x')Function(f)()}else if(v.target===$('dr'))$('dr').close()};
const dark=on=>document.body.classList.toggle('dark',on);dark(!!localStorage.dark);
$('moon').onclick=()=>{localStorage.dark=localStorage.dark?'':'1';dark(!!localStorage.dark)};
const toast=(h)=>{const d=document.createElement('div');d.className='toast';d.innerHTML=h+'<button>Tutup</button>';d.querySelector('button').onclick=()=>d.remove();document.body.append(d)};
$('flag').onclick=()=>toast('<p>Bahasa: Indonesia</p>');
navigator.getBattery?.().then(b=>{const f=()=>{$('bat').hidden=false;$('bat').textContent=(b.charging?'⚡︎':'')+Math.round(b.level*100)+'%'};f();b.onlevelchange=b.onchargingchange=f});
let T,day,done,src;
const P={pin:'M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',cal:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',aim:'M12 5a7 7 0 100 14 7 7 0 000-14zM12 2v5M12 17v5M2 12h5M17 12h5M11 12h2'};
$('pray').innerHTML=`<div class="bar"><div class="where">${svg(P.pin)}<b id="city">Jakarta</b></div><div class="clock"><p><strong id="hm"></strong><small id="tz"></small></p><span>${svg(P.cal)}<i id="tgl"></i></span></div><button id="loc">${svg(P.aim)}<span>Pakai lokasi saya</span> »</button></div><div class="next" id="nx">Memuat jadwal sholat...</div>`;
const pos=()=>G('loc')||[-6.2,106.82];
async function times(){day=new Date().toDateString();const n=new Date(),p=pos(),dd=[n.getDate(),n.getMonth()+1,n.getFullYear()].map(v=>String(v).padStart(2,'0')).join('-');
try{T=(await(await fetch(`https://api.aladhan.com/v1/timings/${dd}?latitude=${p[0]}&longitude=${p[1]}&method=20`)).json()).data.timings;tick()}catch{T=null;$('nx').textContent='Jadwal sholat belum bisa dimuat.'}}
async function city(){const p=G('loc');if(!p)return;$('city').textContent='Lokasi Anda';try{const r=await(await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p[0]}&longitude=${p[1]}&localityLanguage=id`)).json();$('city').textContent=r.city||r.locality||'Lokasi Anda'}catch{}}
function locate(tap){navigator.geolocation?.getCurrentPosition(g=>{localStorage.loc=JSON.stringify([g.coords.latitude,g.coords.longitude]);times();city()},()=>{if(tap)toast('<p>Lokasi tidak bisa dibaca. Aktifkan GPS dan izinkan akses lokasi di browser.</p>')},{timeout:15000,maximumAge:6e5})}
function tick(){const now=new Date(),z=-now.getTimezoneOffset()/60;
$('hm').textContent=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');$('tz').textContent={7:'WIB',8:'WITA',9:'WIT'}[z]||'GMT'+(z<0?z:'+'+z);
$('tgl').textContent=now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
if(now.toDateString()!==day)return times();if(!T)return;
const L=[['Fajr','Subuh'],['Dhuhr','Dzuhur'],['Asr','Ashar'],['Maghrib','Maghrib'],['Isha','Isya']].map(([k,t])=>{const[h,m]=T[k].split(':');return{t,s:T[k].slice(0,5),d:new Date(now).setHours(+h,+m,0,0)}});
const cur=L.find(v=>now-v.d>=0&&now-v.d<60000);if(cur&&done!==cur.d){done=cur.d;toast(`<h2>Saatnya sholat ${cur.t}</h2><p>${cur.s}</p>`);navigator.vibrate?.([300,100,300]);try{new Notification('Saatnya sholat '+cur.t)}catch{}}
const nx=L.find(v=>v.d>now)||{...L[0],d:L[0].d+864e5},s=Math.floor((nx.d-now)/1000);$('nx').textContent=`${nx.t} ${nx.s}, ${Math.floor(s/3600)}j ${Math.floor(s%3600/60)}m ${s%60}d lagi`}
$('loc').onclick=()=>locate(true);
times();city();locate();setInterval(tick,1000);
async function site(){try{const s=await api('/api/site');let c=$('closed');if(s.closed&&ses()?.r!=='owner'){if(!c){document.body.insertAdjacentHTML('beforeend',`<dialog id="closed">${chibi(3)}<h2>Toko sedang ditutup</h2><p>Silakan kembali lagi nanti.</p><a href="login.html">Login</a></dialog>`);$('closed').oncancel=v=>v.preventDefault();$('closed').showModal()}}else c?.remove();
if(s.ann&&localStorage.ann!=s.ann.id){localStorage.ann=s.ann.id;toast(`<h2>Pengumuman dari ${e(s.ann.by)}</h2><p>${e(s.ann.text)}</p>`)}}catch{}}
site();setInterval(site,60000);
if(D){apply(D)}
