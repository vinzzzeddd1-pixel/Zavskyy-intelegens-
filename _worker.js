const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
async function sign(t,k){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t)))))}
const str=(v,n)=>typeof v==='string'&&v.length<=n;
function valid(d){const s=d?.settings;return s&&'name title sub promo wa tiktok about'.split(' ').every(k=>str(s[k],500))&&/^\d{9,15}$/.test(s.wa)&&/^[\w.]*$/.test(s.tiktok)&&Array.isArray(d.posters)&&d.posters.length<=20&&d.posters.every(p=>str(p.cat,30)&&str(p.title,60)&&str(p.img,500000)&&/^(p\d\.jpg$|https:\/\/|data:image\/)/.test(p.img))&&Array.isArray(d.products)&&d.products.length<=200&&d.products.every(p=>str(p.id,40)&&str(p.name,80)&&p.name.trim()&&str(p.cat,30)&&str(p.icon,8)&&str(p.desc,600)&&Number.isInteger(p.price)&&p.price>=0&&str(p.img,200000)&&(!p.img||/^(https:\/\/|data:image\/)/.test(p.img)))}
export default{async fetch(req,env){
if(Date.now()<1798939800000){const p=new URL(req.url).pathname;if(!/^\/(osw\.woff2|hand\.woff2|favicon\.png|robots\.txt|sitemap\.xml)$/.test(p)){
const h={'content-type':'text/html;charset=utf-8','cache-control':'no-store','retry-after':String(Math.ceil((1798939800000-Date.now())/1000))};
if(p.startsWith('/api/'))return new Response('{"error":"Toko sedang ditutup"}',{status:503,headers:{...h,'content-type':'application/json'}});
const r=await env.ASSETS.fetch(new URL('/closed',req.url));return new Response(r.body,{status:503,headers:h})}}
const url=new URL(req.url),path=url.pathname;
if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
if(path==='/api/data'&&req.method==='GET')return J(env.DB&&await env.DB.get('data','json')||await(await env.ASSETS.fetch(new URL('/data.json',url))).json());
if(!env.DB)return J({error:'KV dengan nama DB belum dipasang di Settings > Bindings'},500);
const x=await extra(req,env,path);if(x)return x;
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

async function extra(req,env,path){
const db=env.DB,get=async(k,d)=>await db.get(k,'json')??d,put=(k,v,o)=>db.put(k,JSON.stringify(v),o);
if(!/^\/api\/(register|auth|site|owner|order|orders|board)$/.test(path))return;
if(path==='/api/site')return J(await get('site',{closed:false,ann:null}));
if(path==='/api/board')return J(Object.entries(await get('board',{})).sort((a,b)=>b[1]-a[1]).slice(0,20));
const b=req.method==='POST'?await req.json().catch(()=>({})):{};
let key=await db.get('secret');if(!key){key=crypto.randomUUID()+crypto.randomUUID();await db.put('secret',key)}
const auth=(req.headers.get('authorization')||'');
const token=async(u,r)=>{const p=btoa(JSON.stringify({u,r,exp:Date.now()+31536e6}));return J({token:p+'.'+await sign(p,key),u,r})};
const hash=async(p,s)=>{const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(s),iterations:10000},m,256))))};
if(path==='/api/register'||path==='/api/auth'){
 const u=String(b.u||''),p=String(b.p||''),id=u.toLowerCase(),ip='f:'+req.headers.get('cf-connecting-ip'),n=+await db.get(ip)||0;
 if(n>=8)return J({error:'Terlalu banyak percobaan. Tunggu 15 menit.'},429);
 const fail=async m=>{await db.put(ip,String(n+1),{expirationTtl:900});return J({error:m},401)};
 if(path==='/api/register'){if(!/^\w{3,20}$/.test(u)||p.length<8||p.length>100)return J({error:'Username 3-20 huruf/angka, sandi minimal 8 karakter'},400);
  if(id==='alvvin'||await get('u:'+id))return J({error:'Username sudah dipakai'},409);
  const s=crypto.randomUUID();await put('u:'+id,{u,s,h:await hash(p,s)});return token(u,'user')}
 if(id==='alvvin')return env.OWNER_PASSWORD&&await sign(p,key)===await sign(env.OWNER_PASSWORD,key)?token('Alvvin','owner'):fail('Username atau sandi salah');
 const a=await get('u:'+id);return a&&await hash(p,a.s)===a.h?token(a.u,'user'):fail('Username atau sandi salah')}
if(path==='/api/orders'){const [exp,sig]=auth.split('.');
 if(!env.ADMIN_PASSWORD||!(+exp>Date.now())||sig!==await sign(exp,env.ADMIN_PASSWORD))return J({error:'Masuk sebagai admin'},401);
 if(req.method==='POST'){const o=await get('o:'+b.oid);if(!o)return J({error:'Pesanan tidak ada'},404);
  if(b.ok){const B=await get('board',{});B[o.u]=(B[o.u]||0)+1;await put('board',B);if(o.code){const V=await get('vouchers',{});if(V[o.code]){V[o.code].used++;await put('vouchers',V)}}}
  await db.delete('o:'+b.oid);return J({ok:true})}
 const {keys}=await db.list({prefix:'o:'});return J(await Promise.all(keys.slice(0,40).map(async k=>({oid:k.name.slice(2),...await get(k.name)}))))}
const [pl,sg]=auth.split('.');let me;
if(pl&&sg===await sign(pl,key)){me=JSON.parse(atob(pl));if(me.exp<Date.now())me=null}
if(!me)return J({error:'Silakan login'},401);
if(path==='/api/owner'){if(me.r!=='owner')return J({error:'Khusus owner'},403);
 const site=await get('site',{closed:false,ann:null}),V=await get('vouchers',{});
 if('closed' in b)site.closed=!!b.closed;
 if('ann' in b)site.ann=b.ann?{id:Date.now(),text:String(b.ann).slice(0,300),by:'Alvvin'}:null;
 if(b.code){const c=String(b.code).toUpperCase(),pc=+b.percent,max=+b.max;if(!/^[A-Z0-9]{4,16}$/.test(c)||!(pc>=1&&pc<=90)||!(max>=1))return J({error:'Kode 4-16 huruf/angka, diskon 1-90%, kuota minimal 1'},400);V[c]={percent:Math.floor(pc),max:Math.floor(max),used:0};await put('vouchers',V)}
 if(b.del){delete V[b.del];await put('vouchers',V)}
 if('closed' in b||'ann' in b)await put('site',site);
 return J({site,vouchers:V})}
if((await get('site',{})).closed)return J({error:'Toko sedang ditutup'},403);
const D=await get('data')||await(await env.ASSETS.fetch(new URL('/data.json',req.url))).json();
let sum=0;const items=[];for(const [id,q] of Object.entries(b.items||{})){const p=D.products.find(p=>p.id===id);if(p&&q>0&&q<1000){sum+=p.price*Math.floor(q);items.push(p.name+' x'+Math.floor(q))}}
if(!items.length)return J({error:'Keranjang kosong'},400);
const code=String(b.code||'').toUpperCase();let disc=0;
if(code){const v=(await get('vouchers',{}))[code];if(!v||v.used>=v.max)return J({error:'Voucher tidak berlaku atau sudah habis'},400);disc=Math.floor(sum*v.percent/100)}
if(b.preview)return J({disc,total:sum-disc});
const oid=crypto.randomUUID().slice(0,8).toUpperCase();await put('o:'+oid,{u:me.u,items,code,total:sum-disc},{expirationTtl:2592000});
return J({oid,disc,total:sum-disc,items})}
