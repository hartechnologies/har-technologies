// TQ Technologies Admin Dashboard — Version 2
// Uses the Supabase publishable key. RLS and database triggers enforce access.
"use strict";
const SUPABASE_URL = "https://rqxnnnbusotuqnmcuspj.supabase.co";
const SUPABASE_KEY = "sb_publishable_Am6POj9y6j1igc0bjt1EXg_ePoX2Vbs";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (id) => document.getElementById(id);
let user = null, customers = [], projects = [];
const statusNames = {pending:"Pending",in_progress:"In progress",review:"Review",completed:"Completed"};
const priorities = ["low","normal","high","urgent"];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate = (v) => v ? new Date(v+"T00:00:00").toLocaleDateString() : "—";
function note(message, kind="") { $("notice").textContent=message; $("notice").className="notice "+kind; }
function tab(name) {
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.id==="tab-"+name));
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
const customer = (id) => customers.find(c=>c.id===id);

async function loadMessages() {
  const {data,error}=await db.from("project_messages")
    .select("id,project_id,sender_id,message,created_at")
    .order("created_at",{ascending:false}).limit(10);
  if(error){$("recentMessages").textContent="Could not load messages: "+error.message;return;}
  $("recentMessages").innerHTML=(data||[]).map(m=>{
    const p=projects.find(x=>x.id===m.project_id);
    return `<div class="item"><b>${esc(p?.title||"Project message")}</b><p>${esc(m.message)}</p><small class="muted">${m.created_at?new Date(m.created_at).toLocaleString():""}</small></div>`;
  }).join("")||"No messages yet.";
}

function renderProjects() {
  $("projectRows").innerHTML=projects.map(p=>`
    <tr>
      <td><b>${esc(p.title)}</b><br><span class="muted">${esc(p.description||"")}</span></td>
      <td>${esc(customer(p.client_id)?.full_name||customer(p.client_id)?.email||"Unknown")}</td>
      <td><select data-field="status" data-project="${esc(p.id)}">${Object.entries(statusNames).map(([v,l])=>`<option value="${v}" ${p.status===v?"selected":""}>${l}</option>`).join("")}</select></td>
      <td><select data-field="priority" data-project="${esc(p.id)}">${priorities.map(v=>`<option value="${v}" ${(p.priority||"normal")===v?"selected":""}>${v[0].toUpperCase()+v.slice(1)}</option>`).join("")}</select></td>
      <td><input type="date" data-field="due_date" data-project="${esc(p.id)}" value="${esc(p.due_date||"")}"></td>
      <td><input type="number" min="0" max="100" style="width:78px" data-field="progress" data-project="${esc(p.id)}" value="${Number(p.progress||0)}" aria-label="Progress percentage">%</td>
    </tr>`).join("")||'<tr><td colspan="6">No projects yet.</td></tr>';

  $("recent").innerHTML=projects.slice(0,4).map(p=>`
    <div class="item"><b>${esc(p.title)}</b><p>${esc(customer(p.client_id)?.full_name||"Customer")} · ${esc(statusNames[p.status]||p.status)} · ${Number(p.progress||0)}% complete</p></div>`
  ).join("")||"No projects created yet.";

  $("messageProject").innerHTML='<option value="">Choose project…</option>'+projects.map(p=>`<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("");
  document.querySelectorAll("[data-project][data-field]").forEach(control=>{
    control.addEventListener("change",async()=>{
      const id=control.dataset.project, field=control.dataset.field;
      let value=control.value;
      if(field==="progress"){
        value=Number(value);
        if(!Number.isInteger(value)||value<0||value>100){note("Progress must be a whole number from 0 to 100.","error");return;}
      }
      if(field==="due_date" && value==="") value=null;
      const payload={[field]:value,updated_at:new Date().toISOString()};
      if(field==="status" && value==="completed") payload.progress=100;
      const {error}=await db.from("projects").update(payload).eq("id",id);
      if(error){note("Could not update project: "+error.message,"error");await load();return;}
      const row=projects.find(x=>x.id===id); if(row) row[field]=value;
      note("Project "+field.replace("_"," ")+" updated.","success");
      if(field==="status" || field==="progress") {
        const p=projects.find(x=>x.id===id);
        if(p) await db.from("notifications").insert({
          user_id:p.client_id,
          title:"Your project has been updated",
          body:field==="status" ? `The status of "${p.title}" is now ${statusNames[value]}.` : `Progress for "${p.title}" is now ${value}%.`
        });
      }
      await load();
    });
  });
}

async function load() {
  note("Loading workspace…");
  const [cr,pr]=await Promise.all([
    db.from("profiles").select("id,full_name,email,phone,role").eq("role","client").order("full_name"),
    db.from("projects").select("id,client_id,title,description,status,priority,due_date,progress,created_at,updated_at").order("created_at",{ascending:false})
  ]);
  if(cr.error) throw cr.error;
  if(pr.error) throw pr.error;
  customers=cr.data||[]; projects=pr.data||[];
  $("customerCount").textContent=customers.length;
  $("projectCount").textContent=projects.length;
  $("progressCount").textContent=projects.filter(p=>p.status==="in_progress").length;
  $("customerRows").innerHTML=customers.map(c=>`<tr><td>${esc(c.full_name||"—")}</td><td>${esc(c.email||"—")}</td><td>${esc(c.phone||"—")}</td><td><span class="pill">${esc(c.role)}</span></td></tr>`).join("")||'<tr><td colspan="4">No customers found.</td></tr>';
  $("client").innerHTML='<option value="">Choose customer…</option>'+customers.map(c=>`<option value="${esc(c.id)}">${esc(c.full_name||c.email||c.id)} — ${esc(c.email||"")}</option>`).join("");
  renderProjects();
  await loadMessages();
  note("Dashboard data loaded.","success");
}

async function init() {
  const {data:{session},error}=await db.auth.getSession();
  if(error) throw error;
  if(!session){$("loading").textContent="No active session. Sign in at portal.html, then open admin.html.";note("Please sign in first.","error");return;}
  user=session.user;
  const {data:p,error:e}=await db.from("profiles").select("id,full_name,email,role").eq("id",user.id).single();
  if(e) throw e;
  if(!p||p.role!=="admin"){$("loading").textContent="Access denied: this account is not an administrator.";note("Administrator access required.","error");return;}
  $("identity").textContent=(p.full_name||p.email||user.email)+" · Administrator";
  $("loading").hidden=true; $("app").hidden=false;
  await load();
}

$("projectForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget,button=form.querySelector('button[type="submit"],button:not([type])');
  if(button)button.disabled=true;
  try{
    const payload={
      client_id:$("client").value,title:$("title").value.trim(),
      description:$("description").value.trim(),status:$("status").value,
      priority:$("priority").value,due_date:$("dueDate").value||null,
      progress:Number($("progress").value||0)
    };
    if(payload.status==="completed") payload.progress=100;
    if(!payload.client_id)throw new Error("Choose a customer first.");
    if(!payload.title)throw new Error("Enter a project title.");
    if(!Number.isInteger(payload.progress)||payload.progress<0||payload.progress>100)throw new Error("Progress must be between 0 and 100.");
    const {error}=await db.from("projects").insert(payload);
    if(error)throw error;
    const {error:notificationError}=await db.from("notifications").insert({
      user_id:payload.client_id,title:"A project has been added to your workspace",
      body:`TQ Technologies created the project "${payload.title}".`
    });
    form.reset();
    $("progress").value=0;
    await load();tab("projects");
    note(notificationError?"Project created. Notification could not be sent: "+notificationError.message:"Project created and customer notified.","success");
  }catch(error){note(error.message||"Could not create project.","error");}
  finally{if(button)button.disabled=false;}
});

$("messageForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const button=e.currentTarget.querySelector("button");button.disabled=true;
  try{
    const payload={project_id:$("messageProject").value,sender_id:user.id,message:$("message").value.trim()};
    if(!payload.project_id||!payload.message)throw new Error("Choose a project and enter a message.");
    const {error}=await db.from("project_messages").insert(payload);
    if(error)throw error;
    $("message").value="";await loadMessages();note("Message sent.","success");
  }catch(error){note(error.message||"Could not send message.","error");}
  finally{button.disabled=false;}
});
$("refresh").addEventListener("click",()=>load().catch(e=>note("Refresh failed: "+e.message,"error")));
$("signOut").addEventListener("click",async()=>{await db.auth.signOut();location.href="portal.html";});
init().catch(e=>{$("loading").textContent="Dashboard setup error. Check the table structure and RLS policies.";note(e.message,"error");});
