// TQ Technologies Admin Dashboard — V2.1
// Browser publishable key only. Supabase RLS is the security boundary.
"use strict";
const SUPABASE_URL = "https://rqxnnnbusotuqnmcuspj.supabase.co";
const SUPABASE_KEY = "sb_publishable_Am6POj9y6j1igc0bjt1EXg_ePoX2Vbs";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
let user = null, customers = [], projects = [];
const statusNames = {pending:"Pending",in_progress:"In progress",review:"Review",completed:"Completed"};
const priorities = ["low","normal","high","urgent"];
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateLabel = v => v ? new Date(v+"T00:00:00").toLocaleDateString() : "Not set";
function note(message,kind=""){ $("notice").textContent=message; $("notice").className="notice "+kind; }
function tab(name){
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.id==="tab-"+name));
  if(name==="activity") loadActivity().catch(e=>note("Activity could not load: "+e.message,"error"));
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
const customer = id => customers.find(c=>c.id===id);

function renderCustomers(){
  const q=($("customerSearch")?.value||"").trim().toLowerCase();
  const filtered=customers.filter(c=>[c.full_name,c.email,c.phone].some(v=>String(v||"").toLowerCase().includes(q)));
  $("customerRows").innerHTML=filtered.map(c=>`<tr>
    <td>${esc(c.full_name||"—")}</td><td>${esc(c.email||"—")}</td>
    <td>${esc(c.phone||"—")}</td><td>${c.created_at?esc(new Date(c.created_at).toLocaleDateString()):"—"}</td>
    <td><span class="pill">${esc(c.role)}</span></td></tr>`).join("")||'<tr><td colspan="5">No matching customers.</td></tr>';
}
$("customerSearch")?.addEventListener("input",renderCustomers);

function activityText(item){
  const d=item.details||{};
  if(item.event_type==="project_created") return `Project created: ${d.title||"Untitled"} · ${d.status||"pending"} · ${d.priority||"normal"} priority · ${d.progress??0}%`;
  if(item.event_type==="status_changed") return `Status changed: ${d.from||"—"} → ${d.to||"—"}`;
  if(item.event_type==="progress_changed") return `Progress changed: ${d.from??0}% → ${d.to??0}%`;
  if(item.event_type==="priority_changed") return `Priority changed: ${d.from||"—"} → ${d.to||"—"}`;
  if(item.event_type==="due_date_changed") return `Due date changed: ${d.from||"Not set"} → ${d.to||"Not set"}`;
  if(item.event_type==="message_sent") return "A project message was sent.";
  return item.event_type||"Project activity";
}
async function loadActivity(){
  const {data,error}=await db.from("project_activity")
    .select("id,project_id,actor_id,event_type,details,created_at")
    .order("created_at",{ascending:false}).limit(60);
  if(error) throw error;
  const rows=data||[];
  $("activityFeed").innerHTML=rows.map(item=>{
    const p=projects.find(x=>x.id===item.project_id);
    return `<div class="item"><b>${esc(p?.title||"Project")}</b><p>${esc(activityText(item))}</p><small class="muted">${esc(item.created_at?new Date(item.created_at).toLocaleString():"")}</small></div>`;
  }).join("")||"No project activity yet.";
}
async function loadMessages(){
  const {data,error}=await db.from("project_messages")
    .select("id,project_id,sender_id,message,created_at")
    .order("created_at",{ascending:false}).limit(10);
  if(error){$("recentMessages").textContent="Could not load messages: "+error.message;return;}
  $("recentMessages").innerHTML=(data||[]).map(m=>{
    const p=projects.find(x=>x.id===m.project_id);
    return `<div class="item"><b>${esc(p?.title||"Project message")}</b><p>${esc(m.message)}</p><small class="muted">${m.created_at?new Date(m.created_at).toLocaleString():""}</small></div>`;
  }).join("")||"No messages yet.";
}
function renderProjects(){
  $("projectRows").innerHTML=projects.map(p=>`<tr>
    <td><b>${esc(p.title)}</b><br><span class="muted">${esc(p.description||"")}</span></td>
    <td>${esc(customer(p.client_id)?.full_name||customer(p.client_id)?.email||"Unknown")}</td>
    <td><select data-field="status" data-project="${esc(p.id)}">${Object.entries(statusNames).map(([v,l])=>`<option value="${v}" ${p.status===v?"selected":""}>${l}</option>`).join("")}</select></td>
    <td><select data-field="priority" data-project="${esc(p.id)}">${priorities.map(v=>`<option value="${v}" ${(p.priority||"normal")===v?"selected":""}>${v[0].toUpperCase()+v.slice(1)}</option>`).join("")}</select></td>
    <td><input type="date" data-field="due_date" data-project="${esc(p.id)}" value="${esc(p.due_date||"")}"></td>
    <td><input type="number" min="0" max="100" style="width:78px" data-field="progress" data-project="${esc(p.id)}" value="${Number(p.progress||0)}" aria-label="Progress percentage">%</td>
    </tr>`).join("")||'<tr><td colspan="6">No projects yet.</td></tr>';
  $("recent").innerHTML=projects.slice(0,4).map(p=>`<div class="item"><b>${esc(p.title)}</b><p>${esc(customer(p.client_id)?.full_name||"Customer")} · ${esc(statusNames[p.status]||p.status)} · ${Number(p.progress||0)}% complete</p></div>`).join("")||"No projects created yet.";
  $("messageProject").innerHTML='<option value="">Choose project…</option>'+projects.map(p=>`<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("");
  document.querySelectorAll("[data-project][data-field]").forEach(control=>control.addEventListener("change",async()=>{
    const id=control.dataset.project,field=control.dataset.field;let value=control.value;
    if(field==="progress"){value=Number(value);if(!Number.isInteger(value)||value<0||value>100){note("Progress must be 0–100.","error");return;}}
    if(field==="due_date"&&value==="")value=null;
    const payload={[field]:value,updated_at:new Date().toISOString()};
    const {error}=await db.from("projects").update(payload).eq("id",id);
    if(error){note("Update failed: "+error.message,"error");await load();return;}
    const p=projects.find(x=>x.id===id);
    if(p){
      const message=field==="status"?`Status is now ${statusNames[value]}.`:field==="progress"?`Progress is now ${value}%.`:field==="priority"?`Priority is now ${value}.`:`Due date is now ${value||"not set"}.`;
      const {error:ne}=await db.from("notifications").insert({user_id:p.client_id,title:"Your project was updated",body:`${p.title}: ${message}`});
      if(ne) console.warn("Project updated; notification insert failed:",ne.message);
    }
    await load();note("Project updated. Its activity was recorded.","success");
  }));
}
async function load(){
  note("Loading workspace…");
  const [cr,pr]=await Promise.all([
    db.from("profiles").select("id,full_name,email,phone,role,created_at").eq("role","client").order("full_name"),
    db.from("projects").select("id,client_id,title,description,status,priority,due_date,progress,created_at,updated_at").order("created_at",{ascending:false})
  ]);
  if(cr.error)throw cr.error;if(pr.error)throw pr.error;
  customers=cr.data||[];projects=pr.data||[];
  $("customerCount").textContent=customers.length;$("projectCount").textContent=projects.length;
  $("progressCount").textContent=projects.filter(p=>p.status==="in_progress").length;
  renderCustomers();renderProjects();await Promise.all([loadMessages(),loadActivity()]);
  note("Dashboard data loaded.","success");
}
async function init(){
  const {data:{session},error}=await db.auth.getSession();if(error)throw error;
  if(!session){$("loading").textContent="No active session. Sign in at portal.html, then open admin.html.";note("Please sign in first.","error");return;}
  user=session.user;
  const {data:p,error:e}=await db.from("profiles").select("id,full_name,email,role").eq("id",user.id).single();
  if(e)throw e;if(!p||p.role!=="admin"){$("loading").textContent="Access denied: administrator role required.";note("Administrator access required.","error");return;}
  $("identity").textContent=(p.full_name||p.email||user.email)+" · Administrator";
  $("loading").hidden=true;$("app").hidden=false;await load();
}
$("projectForm").addEventListener("submit",async e=>{
  e.preventDefault();const form=e.currentTarget,button=form.querySelector("button");button.disabled=true;
  try{
    const payload={client_id:$("client").value,title:$("title").value.trim(),description:$("description").value.trim(),
      status:$("status").value,priority:$("priority").value,due_date:$("dueDate").value||null,progress:Number($("progress").value||0)};
    if(!payload.client_id||!payload.title)throw new Error("Choose a customer and enter a title.");
    if(!Number.isInteger(payload.progress)||payload.progress<0||payload.progress>100)throw new Error("Progress must be 0–100.");
    const {error}=await db.from("projects").insert(payload);if(error)throw error;
    const {error:ne}=await db.from("notifications").insert({user_id:payload.client_id,title:"A project has been added",body:`TQ Technologies created "${payload.title}" in your workspace.`});
    form.reset();$("progress").value=0;await load();tab("projects");
    note(ne?"Project created; notification failed: "+ne.message:"Project created, assigned and customer notified.","success");
  }catch(error){note(error.message||"Could not create project.","error");}finally{button.disabled=false;}
});
$("messageForm").addEventListener("submit",async e=>{
  e.preventDefault();const button=e.currentTarget.querySelector("button");button.disabled=true;
  try{
    const payload={project_id:$("messageProject").value,sender_id:user.id,message:$("message").value.trim()};
    if(!payload.project_id||!payload.message)throw new Error("Choose a project and enter a message.");
    const {error}=await db.from("project_messages").insert(payload);if(error)throw error;
    const p=projects.find(x=>x.id===payload.project_id);
    if(p){const {error:ne}=await db.from("notifications").insert({user_id:p.client_id,title:"New project message",body:`TQ Technologies sent a message about "${p.title}".`});if(ne)console.warn(ne.message);}
    $("message").value="";await Promise.all([loadMessages(),loadActivity()]);note("Message sent.","success");
  }catch(error){note(error.message||"Could not send message.","error");}finally{button.disabled=false;}
});
$("refresh").addEventListener("click",()=>load().catch(e=>note("Refresh failed: "+e.message,"error")));
$("signOut").addEventListener("click",async()=>{await db.auth.signOut();location.href="portal.html";});
init().catch(e=>{$("loading").textContent="Dashboard setup error. Check database columns and RLS.";note(e.message,"error");});
