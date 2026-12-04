import {json, verifyPassword, createSession, cleanUser} from "./_utils.js";
export async function onRequestPost({request,env}) {
  try {
    const {email,password}=await request.json();
    const e=String(email||"").trim().toLowerCase();
    const user=await env.DB.prepare("SELECT id,name,email,password_hash,password_salt FROM users WHERE email=?").bind(e).first();
    if(!user||!await verifyPassword(String(password||""),user.password_salt,user.password_hash)) return json({error:"Неверный email или пароль"},401);
    const cookie=await createSession(env,user.id);
    return json({user:cleanUser(user)},200,{"Set-Cookie":cookie});
  } catch { return json({error:"Не удалось выполнить вход"},500); }
}
