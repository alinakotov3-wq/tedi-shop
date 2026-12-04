import {json, hashPassword, createSession, cleanUser} from "./_utils.js";
export async function onRequestPost({request,env}) {
  try {
    const {name,email,password}=await request.json();
    const n=String(name||"").trim(), e=String(email||"").trim().toLowerCase(), p=String(password||"");
    if(n.length<2||n.length>80) return json({error:"Укажи имя (2–80 символов)"},400);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||e.length>190) return json({error:"Проверь email"},400);
    if(p.length<8||p.length>200) return json({error:"Пароль должен быть от 8 символов"},400);
    const exists=await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(e).first();
    if(exists) return json({error:"Этот email уже зарегистрирован"},409);
    const {salt,hash}=await hashPassword(p);
    const result=await env.DB.prepare("INSERT INTO users (name,email,password_hash,password_salt,created_at) VALUES (?,?,?,?,?)").bind(n,e,hash,salt,new Date().toISOString()).run();
    const user={id:result.meta.last_row_id,name:n,email:e};
    const cookie=await createSession(env,user.id);
    return json({user:cleanUser(user)},200,{"Set-Cookie":cookie});
  } catch { return json({error:"Не удалось создать аккаунт"},500); }
}
