const P=(id,name,cat,icon,desc)=>({id,name,cat,icon,desc,price:0,img:'',featured:true});
const SEED={settings:{name:'Zavskyy Intelegens',title:'Jasa joki akun, top up game, dan pembuatan website',sub:'Pilih layanan, masukkan ke keranjang, lalu pesan lewat WhatsApp.',promo:'Konsultasi dan pemesanan melalui WhatsApp CS',wa:'6285137256831',tiktok:'zavskyy.intgs',about:'Zavskyy Intelegens melayani joki akun game, top up, dan pembuatan website.'},
products:[P('1','Joki Roblox','Joki','game','Pengerjaan target di Roblox.'),P('2','Joki Free Fire','Joki','game','Push rank atau misi Free Fire.'),P('3','Joki Mobile Legends','Joki','game','Push rank Mobile Legends.'),P('4','Top up Robux','Top Up','topup','Pengisian Robux.'),P('5','Top up Diamond Free Fire','Top Up','topup','Pengisian diamond Free Fire.'),P('6','Top up Diamond Mobile Legends','Top Up','topup','Pengisian diamond Mobile Legends.'),P('7','Pembuatan Website','Website','web','Dikerjakan dari awal sampai siap digunakan.')]};
const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
async function sign(t,k){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t)))))}
const str=(v,n)=>typeof v==='string'&&v.length<=n;
function valid(d){const s=d?.settings;return s&&Object.keys(SEED.settings).every(k=>str(s[k],500))&&/^\d{9,15}$/.test(s.wa)&&/^[\w.]*$/.test(s.tiktok)&&Array.isArray(d.products)&&d.products.length<=200&&d.products.every(p=>str(p.id,40)&&str(p.name,80)&&p.name.trim()&&str(p.cat,30)&&str(p.icon,8)&&str(p.desc,600)&&Number.isInteger(p.price)&&p.price>=0&&str(p.img,200000)&&(!p.img||/^(https:\/\/|data:image\/)/.test(p.img)))}
export default{async fetch(req,env){
const path=new URL(req.url).pathname;
if(path==='/api/data'&&req.method==='GET')return J(await env.DB.get('data','json')||SEED);
if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<10)return J({error:'ADMIN_PASSWORD belum diatur (minimal 10 karakter)'},500);
const key=env.ADMIN_PASSWORD;
if(path==='/api/login'&&req.method==='POST'){
 const ip='f:'+req.headers.get('cf-connecting-ip'),n=+await env.DB.get(ip)||0;
 if(n>=5)return J({error:'Terlalu banyak percobaan. Coba lagi 15 menit.'},429);
 const {password}=await req.json().catch(()=>({}));
 if(await sign(String(password),key)!==await sign(key,key)){await env.DB.put(ip,String(n+1),{expirationTtl:900});return J({error:'Kata sandi salah'},401)}
 const exp=String(Date.now()+36e5*8);return J({token:exp+'.'+await sign(exp,key)})}
if(path==='/api/data'&&req.method==='PUT'){
 const [exp,sig]=(req.headers.get('authorization')||'').split('.');
 if(!(+exp>Date.now())||sig!==await sign(exp,key))return J({error:'Sesi habis, masuk lagi'},401);
 const d=await req.json().catch(()=>null);
 if(!valid(d))return J({error:'Data tidak valid. Periksa nama, harga, nomor WA, dan ukuran gambar.'},400);
 await env.DB.put('data',JSON.stringify(d));return J({ok:true})}
return J({error:'Tidak ditemukan'},404)}};
