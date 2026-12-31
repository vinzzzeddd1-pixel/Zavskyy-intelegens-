const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
async function sign(t,k){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t)))))}
const str=(v,n)=>typeof v==='string'&&v.length<=n;
function valid(d){const s=d?.settings;return s&&'name title sub promo wa tiktok about'.split(' ').every(k=>str(s[k],500))&&/^\d{9,15}$/.test(s.wa)&&/^[\w.]*$/.test(s.tiktok)&&Array.isArray(d.posters)&&d.posters.length<=20&&d.posters.every(p=>str(p.cat,30)&&str(p.title,60)&&str(p.img,500000)&&/^(p\d\.jpg$|https:\/\/|data:image\/)/.test(p.img))&&Array.isArray(d.products)&&d.products.length<=200&&d.products.every(p=>str(p.id,40)&&str(p.name,80)&&p.name.trim()&&str(p.cat,30)&&str(p.icon,8)&&str(p.desc,600)&&Number.isInteger(p.price)&&p.price>=0&&str(p.img,200000)&&(!p.img||/^(https:\/\/|data:image\/)/.test(p.img)))}
export default{async fetch(req,env){
const url=new URL(req.url),path=url.pathname;
if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
if(path==='/api/data'&&req.method==='GET')return J(env.DB&&await env.DB.get('data','json')||await(await env.ASSETS.fetch(new URL('/data.json',url))).json());
if(!env.DB)return J({error:'KV dengan nama DB belum dipasang di Settings > Bindings'},500);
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
