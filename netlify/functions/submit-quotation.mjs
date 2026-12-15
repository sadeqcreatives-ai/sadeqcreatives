import { createClient } from '@supabase/supabase-js';
const headers = {'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST,OPTIONS'};
const json = (statusCode, body) => ({statusCode,headers,body:JSON.stringify(body)});
async function sendEmail(to,subject,html){
  if(!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return {skipped:true};
  const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[to],subject,html})});
  if(!res.ok) throw new Error('Email provider error: '+await res.text()); return res.json();
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function handler(event){
 if(event.httpMethod==='OPTIONS') return {statusCode:204,headers,body:''}; if(event.httpMethod!=='POST') return json(405,{error:'Method not allowed'});
 try{
  const b=JSON.parse(event.body||'{}');
  for(const k of ['name','email','phone','service','details','domain_needed','hosting']) if(!String(b[k]||'').trim()) return json(400,{error:`Please provide ${k}.`});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return json(400,{error:'Enter a valid email address.'});
  if(String(b.details).length<10 || String(b.details).length>3000) return json(400,{error:'Project details must be between 10 and 3000 characters.'});
  const supabase=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const row={client_name:String(b.name).slice(0,100),email:String(b.email).slice(0,160),whatsapp:String(b.phone).slice(0,40),service:String(b.service).slice(0,100),website_type:b.website_type||null,pages:b.pages||null,complexity:b.complexity||null,domain_needed:b.domain_needed,domain_extension:b.domain_extension||'Not sure',hosting:b.hosting,budget:b.budget||'Not specified',features:b.features||'None specified',details:String(b.details),estimate_amount:Number.isFinite(Number(b.estimate_amount))&&b.estimate_amount!==null?Number(b.estimate_amount):null,manual_review:Boolean(b.manual_review),status:'pending'};
  const {data,error}=await supabase.from('quotation_requests').insert(row).select('id').single(); if(error) throw error;
  const admin=process.env.ADMIN_EMAIL||'sadeqcreatives@gmail.com';
  const summary=`<h2>New SadeqCreatives quotation request</h2><p><b>${esc(row.client_name)}</b> — ${esc(row.email)} — ${esc(row.whatsapp)}</p><p>Service: ${esc(row.service)} / ${esc(row.website_type||'')}</p><p>Estimate: ${row.estimate_amount?'₦'+row.estimate_amount.toLocaleString('en-NG'):'Manual review'}</p><p>Domain: ${esc(row.domain_needed)} ${esc(row.domain_extension)}. Hosting: ${esc(row.hosting)}.</p><p>Budget: ${esc(row.budget)}</p><p>Details: ${esc(row.details)}</p><p>Request ID: ${esc(data.id)}</p>`;
  const emailResults=await Promise.allSettled([sendEmail(admin,'New SadeqCreatives quotation request',summary),sendEmail(row.email,'We received your SadeqCreatives quotation request',`<p>Hello ${esc(row.client_name)},</p><p>Thank you for contacting SadeqCreatives. We have received your quotation request and will review your requirements. This is an acknowledgement, not a final quote or booking confirmation.</p><p>We will email you after review.</p><p>SadeqCreatives Design Studio</p>`) ]);
  return json(200,{ok:true,id:data.id,emailConfigured:emailResults.every(x=>x.status==='fulfilled')});
 }catch(e){console.error(e);return json(500,{error:'Unable to save your request. Please try again later.'});}
}
