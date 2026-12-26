// PYQ Ghar payment — shared server logic (Supabase Edge Functions, Deno)
// Secrets SIRF Supabase Edge Functions Secrets me:
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY Supabase khud deta hai.
// Key secret / webhook secret code, git ya chat me KABHI nahi.

export const PLANS: Record<string, { amountPaise: number; label: string }> = {
  // ₹1 test: poora system check karne ke liye, 1 din Saathi, ek khate par ek baar
  saathi_test_1: { amountPaise: 100, label: "PYQ Ghar ₹1 Payment Test — 1 din Saathi" },
  // Asli plan: ₹99 / 6 mahine, ek baar ka payment, auto-renew nahi
  saathi_99_6m: { amountPaise: 9900, label: "PYQ Ghar Saathi — ₹99 / 6 mahine" },
};

export const cors = {
  "Access-Control-Allow-Origin": "https://pyqghar.com",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

export function env(name: string): string {
  const v = Deno.env.get(name) || "";
  if (!v) throw new Error(`Server setting baaki hai: ${name}`);
  return v;
}

export function supabaseUrl(): string {
  return env("SUPABASE_URL").replace(/\/$/, "");
}

// service_role se REST call (RLS bypass — isiliye har jagah user_id jaanchna
// is code ki zimmedari hai)
export async function sb(path: string, init: RequestInit = {}): Promise<any> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const res = await fetch(`${supabaseUrl()}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`Database galti (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
  }
  return data;
}

// Login student ki pehchan uske token se (phone jo bole, wahi sach nahi)
export async function requireUser(req: Request): Promise<{ id: string; email: string }> {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) throw new Error("Pehle login karo");
  const res = await fetch(`${supabaseUrl()}/auth/v1/user`, {
    headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), Authorization: auth },
  });
  if (!res.ok) throw new Error("Login purana ho gaya — dobara login karo");
  const u = await res.json();
  if (!u?.id) throw new Error("Login nahi mila — dobara login karo");
  return { id: u.id, email: u.email || "" };
}

export async function razorpay(path: string, init: RequestInit = {}): Promise<any> {
  const id = env("RAZORPAY_KEY_ID");
  const secret = env("RAZORPAY_KEY_SECRET");
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      Authorization: "Basic " + btoa(`${id}:${secret}`),
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`Razorpay galti (${res.status}): ${data?.error?.description || "jawab nahi aaya"}`);
  }
  return data;
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Student ID pakki karo (pehli baar banti hai, phir kabhi nahi badalti)
export async function ensureStudentCode(userId: string): Promise<string> {
  const rows = await sb(`student_identity?user_id=eq.${userId}&select=student_code`);
  if (rows?.[0]?.student_code) return rows[0].student_code;
  const made = await sb("student_identity", {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });
  return made[0].student_code;
}
