document.querySelectorAll(".year").forEach(el=>el.textContent=new Date().getFullYear());
const routeNames=new Set(["services","about","portfolio","updates","contact","client-portal","admin"]);
const routeParts=location.pathname.split("/").filter(Boolean);
if(routeParts.length && !routeNames.has(routeParts[0])) routeParts.shift();
const current=routeParts[0]||"index";
const activePage=current==="client-portal"?"portal":current;
document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===activePage)a.classList.add("active")});
const form=document.getElementById("quoteForm");
if(form){form.addEventListener("submit",e=>{
 e.preventDefault();
 const name=document.getElementById("name").value.trim();
 const business=document.getElementById("business")?.value.trim()||"Not provided";
 const service=document.getElementById("service").value;
 const details=document.getElementById("details").value.trim();
 const timeline=document.getElementById("timeline").value.trim()||"Not specified";
 const msg=`Hello HAR Technologies,%0A%0AName: ${encodeURIComponent(name)}%0ABusiness: ${encodeURIComponent(business)}%0AService: ${encodeURIComponent(service)}%0AProject: ${encodeURIComponent(details)}%0ATimeline: ${encodeURIComponent(timeline)}`;
 window.open(`https://wa.me/923088207120?text=${msg}`,"_blank","noopener");
});}
