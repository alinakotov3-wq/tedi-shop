import {json, getSessionId} from "./_utils.js";
export async function onRequestPost({request,env}) {
  const sid=getSessionId(request);
  if(sid) await env.DB.prepare("DELETE FROM sessions WHERE id=?").bind(sid).run();
  return json({ok:true},200,{"Set-Cookie":"tedi_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"});
}
