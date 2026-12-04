import {json, getUser} from "./_utils.js";
const CATALOG={
  1:{name:"Runner One",price:2890},2:{name:"Urban High",price:3490},3:{name:"Cargo Motion",price:2190},
  4:{name:"Wide Denim",price:1990},5:{name:"Core Jacket",price:4290},6:{name:"Puffer North",price:4990},
  7:{name:"Essential Hoodie",price:1790},8:{name:"Heavy Oversize",price:1890},9:{name:"Daily Tee",price:890},
  10:{name:"Logo Cap",price:690},11:{name:"Cross Bag",price:1190},12:{name:"Basic Tee",price:790}
};
export async function onRequestGet({request,env}) {
  const user=await getUser(request,env); if(!user)return json({error:"Войди в аккаунт"},401);
  const {results}=await env.DB.prepare("SELECT id,total,status,created_at FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 30").bind(user.id).all();
  return json({orders:results});
}
export async function onRequestPost({request,env}) {
  try{
    const body=await request.json(), c=body.customer||{}, items=body.items||[];
    const name=String(c.fullName||"").trim(),phone=String(c.phone||"").trim(),email=String(c.email||"").trim(),address=String(c.address||"").trim(),payment=String(c.payment||"");
    if(name.length<3||phone.length<7||email.length>190||!email.includes("@")||address.length<4) return json({error:"Заполни все контактные данные корректно"},400);
    if(!["При получении","Перевод на карту"].includes(payment)) return json({error:"Выбери способ оплаты"},400);
    if(!Array.isArray(items)||items.length<1||items.length>30) return json({error:"Корзина пуста или слишком большая"},400);
    let total=0, lines=[];
    for(const item of items){const p=CATALOG[Number(item.id)],qty=Number(item.qty);if(!p||!Number.isInteger(qty)||qty<1||qty>20)return json({error:"Некорректный товар в корзине"},400);total+=p.price*qty;lines.push({id:Number(item.id),name:p.name,price:p.price,qty});}
    const user=await getUser(request,env);
    const result=await env.DB.prepare("INSERT INTO orders (user_id,customer_name,phone,email,address,payment,items_json,total,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(user?.id||null,name,phone,email,address,payment,JSON.stringify(lines),total,"Новый",new Date().toISOString()).run();
    return json({ok:true,orderId:result.meta.last_row_id});
  }catch{return json({error:"Не удалось оформить заказ"},500)}
}
