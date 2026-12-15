const ADMIN_ALLOWED = 'sadeqcreatives@gmail.com';
const client = window.supabase.createClient(window.SADEQ_SUPABASE_URL, window.SADEQ_SUPABASE_PUBLISHABLE_KEY);
const loginForm = document.getElementById('login-form');
const message = document.getElementById('auth-message');
const requestsEl = document.getElementById('requests');
const signout = document.getElementById('signout');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('admin-email').value.trim().toLowerCase();
  if (email !== ADMIN_ALLOWED) { message.textContent = 'This email is not authorised for the administrator account.'; return; }
  message.textContent = 'Sending secure sign-in link…';
  const {error} = await client.auth.signInWithOtp({email, options:{emailRedirectTo:location.origin + '/admin.html'}});
  message.textContent = error ? error.message : 'Check your inbox for the secure sign-in link. You may need to check spam.';
});
signout.addEventListener('click', async () => { await client.auth.signOut(); location.reload(); });
async function loadRequests(session) {
  if ((session.user.email || '').toLowerCase() !== ADMIN_ALLOWED) { message.textContent = 'This account is not authorised.'; await client.auth.signOut(); return; }
  loginForm.hidden = true; signout.hidden = false; message.textContent = 'Signed in as ' + session.user.email + '. Requests are listed below.';
  const {data,error} = await client.from('quotation_requests').select('*').order('created_at',{ascending:false}).limit(100);
  if (error) { requestsEl.innerHTML = `<p class="error">Could not load requests: ${esc(error.message)}. Check the SQL setup and row-level security policies.</p>`; return; }
  if (!data.length) { requestsEl.innerHTML = '<p>No quotation requests yet.</p>'; return; }
  requestsEl.innerHTML = data.map(r => `<article class="request-card"><div class="request-top"><strong>${esc(r.client_name)}</strong><span>${esc(r.status)}</span></div><p>${esc(r.email)} · ${esc(r.whatsapp)}</p><p><b>Service:</b> ${esc(r.service)} ${r.website_type ? '— '+esc(r.website_type) : ''}</p><p><b>Estimate:</b> ${r.estimate_amount ? '₦'+Number(r.estimate_amount).toLocaleString('en-NG') : 'Manual quotation'} · <b>Budget:</b> ${esc(r.budget)}</p><p><b>Domain:</b> ${esc(r.domain_needed)} (${esc(r.domain_extension)}) · <b>Hosting:</b> ${esc(r.hosting)}</p><p><b>Details:</b> ${esc(r.details)}</p><form class="decision-form" data-id="${esc(r.id)}"><label>Final agreed quotation (₦)<input name="final_amount" type="number" min="0" step="500" value="${r.final_amount ?? ''}" placeholder="Enter final amount"></label><label>Message to client<textarea name="admin_message" rows="2" placeholder="Explain the decision or next steps">${esc(r.admin_message || '')}</textarea></label><div class="decision-actions"><button name="status" value="approved" class="button button-submit">Approve & email</button><button name="status" value="rejected" class="button button-reject">Reject & email</button><button name="status" value="more_info" class="button button-neutral">Request details</button></div><small>50% deposit on final amount: ${r.final_amount ? '₦'+(Number(r.final_amount)/2).toLocaleString('en-NG') : 'set final amount first'}.</small></form></article>`).join('');
  requestsEl.querySelectorAll('.decision-form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault(); const button = e.submitter; const fd = new FormData(form);
    const body = {id:form.dataset.id,status:button.value,final_amount:fd.get('final_amount') || null,admin_message:fd.get('admin_message') || ''};
    button.disabled = true; button.textContent = 'Sending…';
    try { const {data:{session:current}} = await client.auth.getSession(); const response = await fetch('/.netlify/functions/admin-decision',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+current.access_token},body:JSON.stringify(body)}); const result = await response.json(); if(!response.ok) throw new Error(result.error || 'Update failed'); message.textContent = 'Decision saved and email notification sent.'; await loadRequests(current); }
    catch(err){ alert(err.message); button.disabled=false; button.textContent=button.value==='approved'?'Approve & email':button.value==='rejected'?'Reject & email':'Request details'; }
  }));
}
client.auth.onAuthStateChange((_event,session) => { if(session) loadRequests(session); });
client.auth.getSession().then(({data:{session}}) => { if(session) loadRequests(session); });
