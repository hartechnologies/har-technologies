// TQ Technologies customer portal — Supabase browser client.
// The publishable key is intended for browser use. Database access is protected by RLS.
(() => {
  "use strict";

  const SUPABASE_URL = "https://rqxnnnbusotuqnmcuspj.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Am6POj9y6j1igc0bjt1EXg_ePoX2Vbs";

  const $ = (id) => document.getElementById(id);
  const statusBox = $("portalStatus");
  const authView = $("authView");
  const workspaceView = $("workspaceView");

  let client;
  let currentUser = null;
  let currentProfile = null;
  let projectsCache = [];
  let customersCache = [];

  const statusNames = {
    pending: "Pending",
    in_progress: "In progress",
    review: "Review",
    completed: "Completed"
  };

  function showStatus(message, type = "success") {
    if (!statusBox) return;
    statusBox.className = type === "error" ? "portal-error" : "portal-success";
    statusBox.textContent = message;
    statusBox.classList.remove("portal-hidden");
  }

  function clearStatus() {
    if (!statusBox) return;
    statusBox.textContent = "";
    statusBox.className = "";
  }

  function setBusy(form, busy) {
    const button = form?.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = busy;
      if (busy) button.dataset.originalText = button.textContent;
      button.textContent = busy ? "Please wait..." : (button.dataset.originalText || button.textContent);
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function niceDate(value) {
    if (!value) return "Date unavailable";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
  }

  function projectCard(project, admin = false) {
    const title = escapeHTML(project.title);
    const description = escapeHTML(project.description || "No description provided.");
    const status = statusNames[project.status] || "Pending";
    const priority = project.priority || "normal";
    const progress = Math.max(0, Math.min(100, Number(project.progress || 0)));
    const dueDate = project.due_date ? niceDate(project.due_date) : "Not set";
    const priority = project.priority || "normal";
    const progress = Math.max(0, Math.min(100, Number(project.progress || 0)));
    const dueDate = project.due_date ? niceDate(project.due_date) : "Not set";
    const owner = admin && project.profiles?.email
      ? `<div class="portal-note">Customer: ${escapeHTML(project.profiles.email)}</div>` : "";
    const statusControl = admin ? `
      <label class="portal-note" for="status-${project.id}">Update status</label>
      <select id="status-${project.id}" data-status-project="${project.id}">
        ${Object.entries(statusNames).map(([key, label]) =>
          `<option value="${key}" ${project.status === key ? "selected" : ""}>${label}</option>`).join("")}
      </select>` : "";
    return `<article class="portal-project">
      <div class="portal-project-head"><strong>${title}</strong><span class="portal-status">${escapeHTML(status)}</span></div>
      ${owner}<p class="portal-note">${description}</p>
      <div class="portal-note">Created: ${escapeHTML(niceDate(project.created_at))} · Priority: ${escapeHTML(priority[0].toUpperCase()+priority.slice(1))} · Due: ${escapeHTML(dueDate)}</div>
      <div class="portal-note" style="margin-top:10px">Progress: ${progress}%</div>
      <div style="height:8px;background:#30333b;border-radius:99px;overflow:hidden;margin-top:6px"><div style="width:${progress}%;height:100%;background:linear-gradient(90deg,#bd8d35,#f0d184);border-radius:99px"></div></div>
      ${statusControl}
    </article>`;
  }

  async function getProfile(userId) {
    const { data, error } = await client.from("profiles")
      .select("id, full_name, email, phone, role")
      .eq("id", userId).single();
    if (error) throw error;
    return data;
  }

  async function loadProjects() {
    let query = client.from("projects")
      .select("id, client_id, title, description, status, priority, due_date, progress, created_at, updated_at")
      .order("created_at", { ascending: false });
    if (currentProfile.role !== "admin") query = query.eq("client_id", currentUser.id);
    const { data, error } = await query;
    if (error) throw error;
    projectsCache = data || [];
    return projectsCache;
  }

  async function loadCustomers() {
    if (currentProfile.role !== "admin") return [];
    const { data, error } = await client.from("profiles")
      .select("id, full_name, email, phone, role")
      .eq("role", "client")
      .order("created_at", { ascending: false });
    if (error) throw error;
    customersCache = data || [];
    return customersCache;
  }

  function setActiveTab(tab) {
    document.querySelectorAll("[data-portal-tab]").forEach((button) => {
      button.classList.toggle("active", button.dataset.portalTab === tab);
    });
    document.querySelectorAll(".portal-tab").forEach((section) => {
      section.classList.toggle("portal-hidden", section.id !== `view-${tab}`);
    });
  }

  async function loadMessages() {
    const list = $("messagesList");
    if (!list) return;
    list.innerHTML = '<div class="portal-empty">Loading messages...</div>';

    let query = client.from("project_messages")
      .select("id, project_id, sender_id, message, created_at")
      .order("created_at", { ascending: false }).limit(100);

    const { data, error } = await query;
    if (error) {
      list.innerHTML = `<div class="portal-error">${escapeHTML(error.message)}</div>`;
      return;
    }
    const messages = data || [];
    if (!messages.length) {
      list.innerHTML = '<div class="portal-empty">No messages yet. Use the form above to contact the team about a project.</div>';
      return;
    }
    list.innerHTML = messages.map((message) => {
      const project = projectsCache.find((item) => item.id === message.project_id);
      return `<article class="portal-message">
        <strong>${escapeHTML(project?.title || "Project message")}</strong>
        <p>${escapeHTML(message.message)}</p>
        <small>${escapeHTML(niceDate(message.created_at))}${message.sender_id === currentUser.id ? " · You" : " · TQ Technologies / customer"}</small>
      </article>`;
    }).join("");
  }


  async function loadActivity() {
    const list = $("activityList");
    if (!list) return;
    const ids = projectsCache.map(project => project.id);
    if (!ids.length) {
      list.innerHTML = '<div class="portal-empty">Project activity will appear here after a project is assigned to your account.</div>';
      return;
    }
    list.innerHTML = '<div class="portal-empty">Loading project activity…</div>';
    const { data, error } = await client.from("project_activity")
      .select("id, project_id, actor_id, event_type, details, created_at")
      .in("project_id", ids)
      .order("created_at", { ascending: false }).limit(100);
    if (error) {
      list.innerHTML = `<div class="portal-error">${escapeHTML(error.message)}</div>`;
      return;
    }
    const label = item => {
      const d = item.details || {};
      switch (item.event_type) {
        case "project_created": return `Project created: ${d.title || "New project"} · ${d.status || "pending"} · ${d.priority || "normal"} priority`;
        case "status_changed": return `Status changed: ${d.from || "—"} → ${d.to || "—"}`;
        case "progress_changed": return `Progress changed: ${d.from ?? 0}% → ${d.to ?? 0}%`;
        case "priority_changed": return `Priority changed: ${d.from || "—"} → ${d.to || "—"}`;
        case "due_date_changed": return `Due date changed: ${d.from || "Not set"} → ${d.to || "Not set"}`;
        case "message_sent": return "A project message was sent.";
        default: return "Project activity recorded.";
      }
    };
    list.innerHTML = (data || []).map(item => {
      const project = projectsCache.find(p => p.id === item.project_id);
      return `<article class="portal-message">
        <strong>${escapeHTML(project?.title || "Project")}</strong>
        <p>${escapeHTML(label(item))}</p>
        <small>${escapeHTML(niceDate(item.created_at))}</small>
      </article>`;
    }).join("") || '<div class="portal-empty">No activity recorded yet.</div>';
  }

  async function loadNotifications() {
    const list = $("notificationsList");
    list.innerHTML = '<div class="portal-empty">Loading notifications...</div>';
    const { data, error } = await client.from("notifications")
      .select("id, title, body, is_read, created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) {
      list.innerHTML = `<div class="portal-error">${escapeHTML(error.message)}</div>`;
      return;
    }
    const rows = data || [];
    if (!rows.length) {
      list.innerHTML = '<div class="portal-empty">You have no notifications.</div>';
      return;
    }
    list.innerHTML = rows.map((item) => `<article class="portal-notification">
      <div class="portal-project-head"><strong>${escapeHTML(item.title)}</strong><span class="portal-status">${item.is_read ? "Read" : "New"}</span></div>
      <p class="portal-note">${escapeHTML(item.body || "")}</p>
      <small class="portal-note">${escapeHTML(niceDate(item.created_at))}</small>
      ${!item.is_read ? `<button class="portal-btn secondary" type="button" data-read-notification="${item.id}">Mark as read</button>` : ""}
    </article>`).join("");
  }

  async function loadAdminData() {
    if (currentProfile.role !== "admin") return;
    const [customers, projects] = await Promise.all([loadCustomers(), loadProjects()]);
    $("projectClient").innerHTML = customers.length
      ? customers.map((customer) => `<option value="${customer.id}">${escapeHTML(customer.full_name || customer.email)} — ${escapeHTML(customer.email)}</option>`).join("")
      : '<option value="">No customer accounts yet</option>';

    $("customerDirectory").innerHTML = customers.length ? `
      <table class="portal-table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th></tr></thead>
      <tbody>${customers.map((customer) => `<tr>
        <td>${escapeHTML(customer.full_name || "—")}</td>
        <td>${escapeHTML(customer.email)}</td>
        <td>${escapeHTML(customer.phone || "—")}</td>
      </tr>`).join("")}</tbody></table>` : '<div class="portal-empty">No customer accounts registered yet.</div>';

    const withProfiles = await Promise.all(projects.map(async (project) => {
      const customer = customers.find((item) => item.id === project.client_id);
      return { ...project, profiles: customer ? { email: customer.email } : null };
    }));
    $("adminProjectsList").innerHTML = withProfiles.length
      ? withProfiles.map((project) => projectCard(project, true)).join("")
      : '<div class="portal-empty">No projects have been created yet.</div>';
  }

  async function refreshWorkspace() {
    currentProfile = await getProfile(currentUser.id);
    if (!currentProfile) throw new Error("Your customer profile could not be found. Contact support.");
    $("welcomeTitle").textContent = `Welcome, ${currentProfile.full_name || currentUser.email}.`;
    $("roleBadge").textContent = currentProfile.role === "admin" ? "Administrator" : "Customer";
    $("workspaceLabel").textContent = currentProfile.role === "admin" ? "TQ Technologies administration" : "Customer dashboard";
    $("adminNav").classList.toggle("portal-hidden", currentProfile.role !== "admin");
    $("profileName").value = currentProfile.full_name || "";
    $("profilePhone").value = currentProfile.phone || "";
    $("profileEmail").value = currentUser.email || "";

    const projects = await loadProjects();
    $("statTotal").textContent = projects.length;
    $("statActive").textContent = projects.filter((p) => p.status === "in_progress").length;
    $("statCompleted").textContent = projects.filter((p) => p.status === "completed").length;

    $("recentProjects").innerHTML = projects.length
      ? projects.slice(0, 3).map((p) => projectCard(p)).join("")
      : '<div class="portal-empty">No projects are assigned to this account yet.</div>';
    $("projectsList").innerHTML = projects.length
      ? projects.map((p) => projectCard(p)).join("")
      : '<div class="portal-empty">No projects are assigned to this account yet. Contact TQ Technologies if you expected to see a project here.</div>';

    $("messageProject").innerHTML = projects.length
      ? projects.map((p) => `<option value="${p.id}">${escapeHTML(p.title)}</option>`).join("")
      : '<option value="">No projects available</option>';
    $("messageForm").querySelector("button").disabled = projects.length === 0;

    if (currentProfile.role === "admin") await loadAdminData();
    await Promise.all([loadMessages(), loadNotifications(), loadActivity()]);
  }

  async function showWorkspace(user) {
    currentUser = user;
    await refreshWorkspace();
    authView.classList.add("portal-hidden");
    workspaceView.classList.remove("portal-hidden");
    setActiveTab("overview");
  }

  async function handleAuthState(session) {
    if (!session?.user) {
      currentUser = null;
      currentProfile = null;
      workspaceView.classList.add("portal-hidden");
      authView.classList.remove("portal-hidden");
      return;
    }
    try {
      await showWorkspace(session.user);
    } catch (error) {
      showStatus(error.message || "Unable to load your workspace.", "error");
    }
  }

  async function init() {
    if (!window.supabase?.createClient) {
      showStatus("The Supabase library did not load. Refresh the page and try again.", "error");
      return;
    }
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    const { data: { session }, error } = await client.auth.getSession();
    if (error) showStatus(error.message, "error");
    if (session) await handleAuthState(session);
    client.auth.onAuthStateChange((_event, nextSession) => {
      // Defer async profile/database work outside the auth callback.
      setTimeout(() => handleAuthState(nextSession), 0);
    });
  }

  $("loginForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); clearStatus();
    const form = event.currentTarget; setBusy(form, true);
    try {
      const { error } = await client.auth.signInWithPassword({
        email: $("loginEmail").value.trim(),
        password: $("loginPassword").value
      });
      if (error) throw error;
      showStatus("Signed in successfully.");
    } catch (error) {
      showStatus(error.message || "Sign-in failed.", "error");
    } finally { setBusy(form, false); }
  });

  $("signupForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); clearStatus();
    const form = event.currentTarget; setBusy(form, true);
    try {
      const { data, error } = await client.auth.signUp({
        email: $("signupEmail").value.trim(),
        password: $("signupPassword").value,
        options: { data: { full_name: $("signupName").value.trim() } }
      });
      if (error) throw error;
      if (data.session) {
        showStatus("Your account was created. Your workspace is loading.");
      } else {
        showStatus("Registration received. Check your email for a confirmation link, then sign in.");
      }
      form.reset();
    } catch (error) {
      showStatus(error.message || "Registration failed.", "error");
    } finally { setBusy(form, false); }
  });

  $("signOutBtn")?.addEventListener("click", async () => {
    clearStatus();
    const { error } = await client.auth.signOut();
    if (error) showStatus(error.message, "error");
    else showStatus("You have signed out.");
  });

  document.querySelectorAll("[data-portal-tab]").forEach((button) => {
    button.addEventListener("click", async () => {
      const tab = button.dataset.portalTab;
      if (tab === "admin" && currentProfile?.role !== "admin") {
        showStatus("Administrator access is required.", "error");
        return;
      }
      setActiveTab(tab);
      if (tab === "messages") await loadMessages();
      if (tab === "activity") await loadActivity();
      if (tab === "notifications") await loadNotifications();
      if (tab === "admin") await loadAdminData();
    });
  });

  $("profileForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); clearStatus();
    const { error } = await client.from("profiles").update({
      full_name: $("profileName").value.trim(),
      phone: $("profilePhone").value.trim()
    }).eq("id", currentUser.id);
    if (error) showStatus(error.message, "error");
    else {
      showStatus("Your profile has been updated.");
      await refreshWorkspace();
    }
  });

  $("messageForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); clearStatus();
    const projectId = $("messageProject").value;
    const message = $("messageText").value.trim();
    if (!projectId || !message) return;
    const { error } = await client.from("project_messages").insert({
      project_id: projectId, sender_id: currentUser.id, message
    });
    if (error) showStatus(error.message, "error");
    else {
      $("messageText").value = "";
      showStatus("Your message has been sent.");
      await loadMessages();
    }
  });

  $("createProjectForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); clearStatus();
    if (currentProfile?.role !== "admin") {
      showStatus("Administrator access is required.", "error"); return;
    }
    const form = event.currentTarget; setBusy(form, true);
    try {
      const clientId = $("projectClient").value;
      if (!clientId) throw new Error("Create a customer account before assigning a project.");
      const title = $("projectTitle").value.trim();
      const description = $("projectDescription").value.trim();
      const status = $("projectStatus").value;
      const priority = $("projectPriority").value;
      const due_date = $("projectDueDate").value || null;
      let progress = Number($("projectProgress").value || 0);
      if (status === "completed") progress = 100;
      if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new Error("Progress must be between 0 and 100.");
      const { data, error } = await client.from("projects").insert({
        client_id: clientId, title, description, status, priority, due_date, progress
      }).select("id").single();
      if (error) throw error;

      const customer = customersCache.find((item) => item.id === clientId);
      if (customer) {
        const { error: notificationError } = await client.from("notifications").insert({
          user_id: clientId,
          title: "A project has been added to your workspace",
          body: `TQ Technologies created the project "${title}".`
        });
        if (notificationError) console.warn("Project created, but notification could not be created:", notificationError.message);
      }
      form.reset();
      showStatus(`Project created successfully${data?.id ? ` (${data.id.slice(0, 8)})` : ""}.`);
      await refreshWorkspace();
    } catch (error) {
      showStatus(error.message || "Could not create project.", "error");
    } finally { setBusy(form, false); }
  });

  $("adminProjectsList")?.addEventListener("change", async (event) => {
    const select = event.target.closest("[data-status-project]");
    if (!select || currentProfile?.role !== "admin") return;
    const projectId = select.dataset.statusProject;
    const newStatus = select.value;
    const project = projectsCache.find((item) => item.id === projectId);
    const updatePayload = { status: newStatus, updated_at: new Date().toISOString() };
    if (newStatus === "completed") updatePayload.progress = 100;
    const { error } = await client.from("projects")
      .update(updatePayload)
      .eq("id", projectId);
    if (error) {
      showStatus(error.message, "error");
      await loadAdminData();
      return;
    }
    if (project) {
      const { error: notificationError } = await client.from("notifications").insert({
        user_id: project.client_id,
        title: "Your project status has changed",
        body: `The status of "${project.title}" is now ${statusNames[newStatus]}.`
      });
      if (notificationError) console.warn("Status updated, but notification could not be created:", notificationError.message);
    }
    showStatus("Project status updated.");
    await refreshWorkspace();
    setActiveTab("admin");
  });

  $("messagesList")?.addEventListener("click", () => {});
  $("notificationsList")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-read-notification]");
    if (!button) return;
    const { error } = await client.from("notifications")
      .update({ is_read: true }).eq("id", button.dataset.readNotification);
    if (error) showStatus(error.message, "error");
    else await loadNotifications();
  });

  init();
})();
