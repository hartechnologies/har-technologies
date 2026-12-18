// HAR Technologies Admin. Browser publishable key only; RLS is mandatory.
const SUPABASE_URL="https://rqxnnnbusotuqnmcuspj.supabase.co";
const SUPABASE_KEY="sb_publishable_Am6POj9y6j1igc0bjt1EXg_ePoX2Vbs";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);let user=null,customers=[],projects=[];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=s=>({pending:"Pending",in_progress:"In progress",review:"Review",completed:"Completed"}[s]||s);
function note(t,c=""){ $("notice").textContent=t;$("notice").className="notice "+c; }
function tab(n){document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===n));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.id==="tab-"+n));}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function customer(id){return customers.find(c=>c.id===id);}
async function load(){
 note("Loading workspace…");
 const [cr,pr]=await Promise.all([
  db.from("profiles").select("id,full_name,email,phone,role").eq("role","client").order("full_name"),
  db.from("projects").select("id,client_id,title,description,status,created_at").order("created_at",{ascending:false})
 ]);
 if(cr.error)throw cr.error;if(pr.error)throw pr.error;customers=cr.data||[];projects=pr.data||[];
 $("customerCount").textContent=customers.length;$("projectCount").textContent=projects.length;
 $("progressCount").textContent=projects.filter(p=>p.status==="in_progress").length;
 $("customerRows").innerHTML=customers.map(c=>`<tr><td>${esc(c.full_name||"—")}</td><td>${esc(c.email||"—")}</td><td>${esc(c.phone||"—")}</td><td><span class="pill">${esc(c.role)}</span></td></tr>`).join("")||'<tr><td colspan="4">No customers found.</td></tr>';
 $("projectRows").innerHTML=projects.map(p=>`<tr><td><b>${esc(p.title)}</b><br>${esc(p.description||"")}</td><td>${esc(customer(p.client_id)?.full_name||customer(p.client_id)?.email||"Unknown")}</td><td><span class="pill">${esc(label(p.status))}</span></td><td><select data-project="${esc(p.id)}">${["pending","in_progress","review","completed"].map(s=>`<option value="${s}" ${p.status===s?"selected":""}>${label(s)}</option>`).join("")}</select></td></tr>`).join("")||'<tr><td colspan="4">No projects yet.</td></tr>';
 $("recent").innerHTML=projects.slice(0,4).map(p=>`<div class="item"><b>${esc(p.title)}</b><p>${esc(customer(p.client_id)?.full_name||"Customer")} · ${esc(label(p.status))}</p></div>`).join("")||"No projects created yet.";
 $("client").innerHTML='<option value="">Choose customer…</option>'+customers.map(c=>`<option value="${esc(c.id)}">${esc(c.full_name||c.email||c.id)}</option>`).join("");
 $("messageProject").innerHTML='<option value="">Choose project…</option>'+projects.map(p=>`<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("");
 document.querySelectorAll("[data-project]").forEach(s=>s.onchange=async()=>{const {error}=await db.from("projects").update({status:s.value}).eq("id",s.dataset.project);if(error){note("Status update failed: "+error.message,"error");return;}note("Project status updated.","success");await load();});
 await loadMessages();note("Dashboard data loaded.","success");
}
async function loadMessages(){
 const {data,error}=await db.from("project_messages").select("id,project_id,sender_id,message,created_at").order("created_at",{ascending:false}).limit(8);
 if(error){$("recentMessages").textContent="Could not load messages: "+error.message;return;}
 $("recentMessages").innerHTML=(data||[]).map(m=>`<div class="item"><b>${esc(projects.find(p=>p.id===m.project_id)?.title||"Project message")}</b><p>${esc(m.message)}</p><small class="muted">${m.created_at?new Date(m.created_at).toLocaleString():""}</small></div>`).join("")||"No messages yet.";
}
async function init(){
 const {data:{session},error}=await db.auth.getSession();if(error)throw error;
 if(!session){$("loading").textContent="No active session. Sign in at portal.html, then open admin.html.";note("Please sign in first.","error");return;}
 user=session.user;
 const {data:p,error:e}=await db.from("profiles").select("id,full_name,email,role").eq("id",user.id).single();
 if(e)throw e;if(!p||p.role!=="admin"){$("loading").textContent="Access denied: this account is not an administrator.";note("Admin role required. Current role: "+(p?.role||"unknown"),"error");return;}
 $("identity").textContent=(p.full_name||p.email||user.email)+" · Administrator";$("loading").hidden=true;$("app").hidden=false;await load();
}
$("projectForm").onsubmit=async e=>{e.preventDefault();const payload={client_id:$("client").value,title:$("title").value.trim(),description:$("description").value.trim(),status:$("status").value};if(!payload.client_id)return note("Select a customer.","error");const {error}=await db.from("projects").insert(payload);if(error)return note("Could not create project: "+error.message,"error");e.target.reset();await load();tab("projects");note("Project created and assigned.","success");};
$("messageForm").onsubmit=async e=>{e.preventDefault();const payload={project_id:$("messageProject").value,sender_id:user.id,message:$("message").value.trim()};if(!payload.project_id||!payload.message)return note("Select a project and enter a message.","error");const {error}=await db.from("project_messages").insert(payload);if(error)return note("Could not send message: "+error.message,"error");$("message").value="";await loadMessages();note("Message sent to the project conversation.","success");};
$("refresh").onclick=()=>load().catch(e=>note("Refresh failed: "+e.message,"error"));
$("signOut").onclick=async()=>{await db.auth.signOut();location.href="portal.html";};
init().catch(e=>{ $("loading").textContent="Dashboard setup error. Check table names and RLS policies.";note(e.message,"error"); });