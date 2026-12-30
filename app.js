import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);

async function show() {
  const { data: { session } } = await sb.auth.getSession();
  $("f").hidden = !!session;
  $("app").hidden = !session;
  if (session) {
    const { data } = await sb.from("profiles").select("display_name");
    $("hi").textContent = "Signed in as " + session.user.email +
      " | profiles visible to you: " + (data ? data.length : 0);
  }
}

$("f").onsubmit = async e => {
  e.preventDefault();
  $("msg").textContent = "Signing in...";
  const { error } = await sb.auth.signInWithPassword({
    email: $("email").value, password: $("pw").value });
  $("msg").textContent = error ? "Could not sign in: " + error.message : "";
  show();
};

$("out").onclick = async () => { await sb.auth.signOut(); show(); };
show();
