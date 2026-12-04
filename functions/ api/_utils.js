export function json(data,status=200,extra={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...extra}})}
function b64(bytes){let s="";for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s)}
function fromB64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
export async function hashPassword(password,saltText){
  const salt=saltText?fromB64(saltText):crypto.getRandomValues(new Uint8Array(16));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:210000,hash:"SHA-256"},key,256);
  return {salt:b64(salt),hash:b64(bits)};
}
export async function verifyPassword(password,salt,expected){const got=await hashPassword(password,salt);const a=fromB64(got.hash),b=fromB64(expected);return a.length===b.length&&a.every((v,i)=>v===b[i])}
export function getSessionId(request){const cookie=request.headers.get("Cookie")||"";const match=cookie.match(/(?:^|;\\s*)tedi_session=([^;]+)/);return match?decodeURIComponent(match[1]):null}
export async function createSession(env,userId){
  const id=b64(crypto.getRandomValues(new Uint8Array(32))).replace(/=+$/,"");
  const expires=new Date(Date.now()+30*24*60*60*1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id,user_id,expires_at) VALUES (?,?,?)").bind(id,userId,expires).run();
  return `tedi_session=${encodeURIComponent(id)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`;
}
export async function getUser(request,env){
  const sid=getSessionId(request);if(!sid)return null;
  const row=await env.DB.prepare("SELECT users.id,users.name,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.id=? AND sessions.expires_at>?").bind(sid,new Date().toISOString()).first();
  return row||null;
}
export function cleanUser(u){return {id:u.id,name:u.name,email:u.email}}
