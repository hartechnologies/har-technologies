// TQ Technologies customer portal preview. This is not production authentication.
const accessView=document.getElementById('accessView');
const dashboardView=document.getElementById('dashboardView');
const demoBtn=document.getElementById('demoBtn');
const exitDemo=document.getElementById('exitDemo');
if(demoBtn){demoBtn.addEventListener('click',()=>{accessView.classList.add('portal-hidden');dashboardView.classList.remove('portal-hidden');window.scrollTo({top:0,behavior:'smooth'});});}
if(exitDemo){exitDemo.addEventListener('click',()=>{dashboardView.classList.add('portal-hidden');accessView.classList.remove('portal-hidden');});}
document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===button));
 ['overview','projects','updates','support'].forEach(tab=>document.getElementById('tab-'+tab).classList.toggle('portal-hidden',button.dataset.tab!==tab));
}));
const accessForm=document.getElementById('accessForm');
if(accessForm){accessForm.addEventListener('submit',e=>{e.preventDefault();
 const name=document.getElementById('clientName').value.trim();
 const email=document.getElementById('clientEmail').value.trim();
 const business=document.getElementById('clientBusiness').value.trim()||'Not provided';
 const message=`Hello TQ Technologies, I would like to request customer portal access.%0AName: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}%0ABusiness: ${encodeURIComponent(business)}`;
 window.open('https://wa.me/923088207120?text='+message,'_blank','noopener');
});}
