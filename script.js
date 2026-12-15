/* SadeqCreatives public quotation form. Secrets are kept in Netlify environment variables. */
const ADMIN_EMAIL = 'sadeqcreatives@gmail.com';
const form = document.getElementById('quotation-form');
const statusEl = document.getElementById('form-status');
const submitButton = document.getElementById('submit-quote');
const typeEl = document.getElementById('website-type');
const pagesEl = document.getElementById('pages');
const complexityEl = document.getElementById('complexity');
const estimateValue = document.getElementById('estimate-value');
const estimateNote = document.getElementById('estimate-note');
document.getElementById('current-year').textContent = new Date().getFullYear();

const menuButton = document.getElementById('menu-toggle');
const nav = document.getElementById('nav-links');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('[data-package]').forEach(link => link.addEventListener('click', () => {
  const pkg = link.dataset.package;
  const map = {'Landing page':'Landing page','Portfolio website':'Portfolio website','Business website':'Business website','E-commerce website':'E-commerce website','Custom web application':'Custom web application'};
  typeEl.value = map[pkg] || '';
  document.getElementById('service').value = 'Full Functional Website Development';
  updateEstimate();
}));

function estimate() {
  const type = typeEl.value;
  const pages = pagesEl.value;
  const complexity = complexityEl.value;
  const bases = {'Landing page':50000,'Portfolio website':70000,'Business website':100000};
  if (!type) return {amount:null,manual:false,note:'Domain and hosting costs are verified and added to the final quotation. Advanced projects require manual review.'};
  if (!Object.hasOwn(bases,type)) return {amount:null,manual:true,note:'This project needs a manual assessment. We will review the requested features, delivery scope and any specialist support required.'};
  let amount = bases[type];
  const pageCount = Number.parseInt(pages,10);
  const included = type === 'Landing page' ? 1 : type === 'Portfolio website' ? 3 : 5;
  if (Number.isFinite(pageCount) && pageCount > included) amount += (pageCount-included)*10000;
  if (complexity === 'More advanced') amount += 20000;
  return {amount,manual:false,note:'Preliminary development estimate only. Domain registration is included as an item in the final quotation after the current registrar price is verified. Hosting is priced according to your preference.'};
}
function updateEstimate() {
  const result = estimate();
  estimateValue.textContent = result.manual ? 'Manual quotation required' : result.amount === null ? 'Select a website category to see an estimate' : `₦${result.amount.toLocaleString('en-NG')} estimated development fee`;
  estimateNote.textContent = result.note;
}
[typeEl,pagesEl,complexityEl].forEach(el => el.addEventListener('change',updateEstimate));
updateEstimate();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusEl.textContent = '';
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form).entries());
  const result = estimate();
  data.estimate_amount = result.amount;
  data.manual_review = result.manual;
  data.admin_email = ADMIN_EMAIL;
  submitButton.disabled = true;
  submitButton.textContent = 'Submitting request…';
  try {
    const response = await fetch('/.netlify/functions/submit-quotation', {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'We could not submit your request. Please try again.');
    form.reset(); updateEstimate();
    statusEl.textContent = 'Thank you. Your quotation request has been received. A confirmation email will be sent if email delivery is configured.';
  } catch (error) {
    statusEl.textContent = error.message + ' If this is a setup preview, the server functions may not be configured yet.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Submit quotation request →';
  }
});
