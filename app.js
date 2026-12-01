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
    const payload = {
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      topic: String(data.get("topic")),
      message: String(data.get("message")).trim()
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
    const { data: { session } } = await client.auth.getSession();
    if (!session) { location.replace("login.html"); return; }
    dashboard.textContent = `Signed in as ${session.user.email}`;
  })();

  const logout = document.querySelector("#logout-button");
  if (logout) logout.addEventListener("click", async () => {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) document.querySelector("#dashboard-message").textContent = error.message;
    else location.href = "index.html";
  });
})();
