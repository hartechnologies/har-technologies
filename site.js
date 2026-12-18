
document.querySelectorAll(".year").forEach(el=>el.textContent=new Date().getFullYear());
const current=(location.pathname.split("/").pop()||"index.html").replace(".html","");
document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===current)a.classList.add("active")});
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
