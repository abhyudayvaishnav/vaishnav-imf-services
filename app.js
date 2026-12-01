(() => {
  const config = window.VAISHNAV_CONFIG || {};
  const configured = /^https:\/\/.+\.supabase\.co$/.test(config.supabaseUrl || "") &&
    !!config.supabaseAnonKey && !config.supabaseAnonKey.startsWith("PASTE_");
  const client = configured && window.supabase
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      })
    : null;

  const message = (form, text, kind = "info") => {
    const el = form.querySelector(".form-message");
    if (el) { el.textContent = text; el.dataset.kind = kind; }
  };
  const requireConfig = form => {
    if (!client) {
      message(form, "Account services are not connected yet. The site owner must add the Supabase project URL and public anon key in config.js.", "error");
      return false;
    }
    return true;
  };

  const signup = document.querySelector("#signup-form");
  if (signup) signup.addEventListener("submit", async e => {
    e.preventDefault();
    if (!requireConfig(signup)) return;
    const data = new FormData(signup);
    const { data: result, error } = await client.auth.signUp({
      email: String(data.get("email")).trim(),
      password: String(data.get("password")),
      options: { data: { full_name: String(data.get("name")).trim() } }
    });
    if (error) return message(signup, error.message, "error");
    message(signup, result.session
      ? "Account created. Opening your member area…"
      : "Account created. Check your email for the verification link before logging in.", "success");
    if (result.session) location.href = "dashboard.html";
    signup.reset();
  });

  const login = document.querySelector("#login-form");
  if (login) login.addEventListener("submit", async e => {
    e.preventDefault();
    if (!requireConfig(login)) return;
    const data = new FormData(login);
    const { error } = await client.auth.signInWithPassword({
      email: String(data.get("email")).trim(),
      password: String(data.get("password"))
    });
    if (error) return message(login, error.message, "error");
    location.href = "dashboard.html";
  });

  const forgot = document.querySelector("#forgot-password");
  if (forgot) forgot.addEventListener("click", async () => {
    if (!client) return alert("Password reset will be available after the Supabase project is connected.");
    const email = document.querySelector('#login-form input[name="email"]').value.trim();
    if (!email) return alert("Enter your email address first.");
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/reset-password.html`
    });
    alert(error ? error.message : "If an account exists for that email, a password reset link has been sent.");
  });

  const enquiry = document.querySelector("#enquiry-form");
  if (enquiry) enquiry.addEventListener("submit", async e => {
    e.preventDefault();
    if (!client) return message(enquiry, "Enquiry delivery is not connected yet. Please call or WhatsApp us for now.", "error");
    const data = new FormData(enquiry);
    const { data: { session } } = await client.auth.getSession();
    const payload = {
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      topic: String(data.get("topic")),
      message: String(data.get("message")).trim(),
      user_id: session?.user?.id || null
    };
    const button = enquiry.querySelector('button[type="submit"]');
    button.disabled = true;
    const { error } = await client.from("enquiries").insert(payload);
    button.disabled = false;
    if (error) return message(enquiry, "We could not send your enquiry. Please try WhatsApp or phone instead.", "error");
    enquiry.reset();
    message(enquiry, "Thank you. Your general enquiry has been submitted.", "success");
  });

  const dashboard = document.querySelector("#member-email");
  if (dashboard) (async () => {
    if (!client) { dashboard.textContent = "Account services are not configured."; return; }
    const { data: { session }, error } = await client.auth.getSession();
    if (error || !session) { location.replace("login.html"); return; }
    const user = session.user;
    const fullName = user.user_metadata?.full_name || "Member";
    dashboard.textContent = user.email || "";
    const name = document.querySelector("#profile-name");
    const email = document.querySelector("#profile-email");
    const created = document.querySelector("#profile-created");
    const welcome = document.querySelector("#welcome-name");
    if (name) name.value = fullName === "Member" ? "" : fullName;
    if (email) email.textContent = user.email || "—";
    if (created) created.textContent = user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, {year:"numeric",month:"long",day:"numeric"}) : "—";
    if (welcome) welcome.textContent = fullName;
  })();

  const profileForm = document.querySelector("#profile-form");
  if (profileForm) profileForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!requireConfig(profileForm)) return;
    const name = String(new FormData(profileForm).get("name") || "").trim();
    if (!name || name.length > 100) return message(profileForm, "Enter a name between 1 and 100 characters.", "error");
    const button = profileForm.querySelector('button[type="submit"]');
    button.disabled = true;
    const { data, error } = await client.auth.updateUser({ data: { full_name: name } });
    button.disabled = false;
    if (error) return message(profileForm, error.message, "error");
    const welcome = document.querySelector("#welcome-name");
    if (welcome) welcome.textContent = data.user.user_metadata?.full_name || name;
    message(profileForm, "Your profile has been updated.", "success");
  });

  const passwordForm = document.querySelector("#password-form");
  if (passwordForm) passwordForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!requireConfig(passwordForm)) return;
    const data = new FormData(passwordForm);
    const password = String(data.get("password") || "");
    const confirm = String(data.get("confirm-password") || "");
    if (password.length < 10) return message(passwordForm, "Use at least 10 characters for your new password.", "error");
    if (password !== confirm) return message(passwordForm, "The passwords do not match.", "error");
    const button = passwordForm.querySelector('button[type="submit"]');
    button.disabled = true;
    const { error } = await client.auth.updateUser({ password });
    button.disabled = false;
    if (error) return message(passwordForm, error.message, "error");
    passwordForm.reset();
    message(passwordForm, "Your password has been changed.", "success");
  });

  const historyList = document.querySelector("#enquiry-history");
  if (historyList) (async () => {
    if (!client) { historyList.textContent = "Enquiry history is unavailable."; return; }
    const { data: { session } } = await client.auth.getSession();
    if (!session) { historyList.textContent = "Please log in to view your enquiries."; return; }
    const { data, error } = await client.from("enquiries")
      .select("id, topic, message, status, created_at")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      historyList.textContent = "Enquiry history is not set up yet. Please complete the database security setup below.";
      return;
    }
    if (!data.length) {
      historyList.textContent = "No enquiries yet. Any general enquiries you submit while signed in will appear here.";
      return;
    }
    historyList.replaceChildren();
    data.forEach(item => {
      const article = document.createElement("article");
      article.className = "history-item";
      const heading = document.createElement("div");
      heading.className = "history-item-heading";
      const topic = document.createElement("strong");
      topic.textContent = item.topic;
      const date = document.createElement("time");
      date.dateTime = item.created_at;
      date.textContent = new Date(item.created_at).toLocaleDateString(undefined, {year:"numeric",month:"short",day:"numeric"});
      heading.append(topic,date);
      const status = document.createElement("span");
      status.className = "history-status";
      status.textContent = item.status || "Received";
      heading.append(status);
      const body = document.createElement("p");
      body.textContent = item.message;
      article.append(heading,body);
      historyList.append(article);
    });
  })();

  const logout = document.querySelector("#logout-button");
  if (logout) logout.addEventListener("click", async () => {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) document.querySelector("#dashboard-message").textContent = error.message;
    else location.href = "index.html";
  });
})();
