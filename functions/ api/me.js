import {json, getUser, cleanUser} from "./_utils.js";
export async function onRequestGet({request,env}) {
  const user=await getUser(request,env);
  if(!user) return json({error:"Не авторизован"},401);
  return json({user:cleanUser(user)});
}
