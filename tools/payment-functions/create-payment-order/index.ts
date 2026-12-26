// create-payment-order — keemat SERVER tay karta hai, phone nahi.
// Deploy: Supabase Edge Functions me isi naam se, JWT verification ON
// (sirf login student bula sakta hai).
import {
  PLANS, cors, ensureStudentCode, json, razorpay, requireUser, sb,
} from "../_shared/payment.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST chahiye" }, 405);
  try {
    const user = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    const plan = PLANS[String(body.plan || "")];
    if (!plan) return json({ error: "Plan galat hai" }, 400);
    const idem = String(body.idempotencyKey || "").slice(0, 80);
    if (!idem) return json({ error: "idempotencyKey chahiye" }, 400);

    // Wahi click dobara aaye to wahi order milega, doosra nahi banega
    const existing = await sb(
      `payment_orders?user_id=eq.${user.id}&idempotency_key=eq.${encodeURIComponent(idem)}&select=*`,
    );
    if (existing?.[0]?.razorpay_order_id && existing[0].status === "created") {
      const o = existing[0];
      return json({
        razorpayOrderId: o.razorpay_order_id, amountPaise: o.amount_paise,
        receipt: o.receipt, studentCode: o.student_code,
      });
    }
    if (existing?.[0]?.status === "paid") {
      return json({ error: "Ye payment pehle hi ho chuka hai — profile me receipt dekho" }, 409);
    }

    // ₹1 test ek khate par ek hi baar (safal wala)
    if (body.plan === "saathi_test_1") {
      const done = await sb(
        `payment_orders?user_id=eq.${user.id}&plan=eq.saathi_test_1&status=eq.paid&select=id`,
      );
      if (done?.length) {
        return json({ error: "₹1 test is khate par pehle ho chuka hai. Asli plan ₹99 / 6 mahine ka hai." }, 409);
      }
    }

    const studentCode = await ensureStudentCode(user.id);
    const receipt = `PG-${studentCode.replace("PG-", "")}-${Date.now().toString(36).toUpperCase()}`;

    // Pehle apna record, phir Razorpay order — paisa kahin atke to
    // receipt number se dono taraf track hoga
    const rows = await sb("payment_orders", {
      method: "POST",
      body: JSON.stringify({
        user_id: user.id, student_code: studentCode, plan: body.plan,
        amount_paise: plan.amountPaise, receipt, idempotency_key: idem,
      }),
    });
    const orderRow = rows[0];

    let rzpOrder;
    try {
      rzpOrder = await razorpay("orders", {
        method: "POST",
        body: JSON.stringify({
          amount: plan.amountPaise, currency: "INR", receipt,
          notes: { student_code: studentCode, plan: body.plan, user_id: user.id },
        }),
      });
    } catch (e) {
      await sb(`payment_orders?id=eq.${orderRow.id}`, {
        method: "PATCH", body: JSON.stringify({ status: "failed", updated_at: new Date().toISOString() }),
      }).catch(() => {});
      throw e;
    }

    await sb(`payment_orders?id=eq.${orderRow.id}`, {
      method: "PATCH",
      body: JSON.stringify({ razorpay_order_id: rzpOrder.id, updated_at: new Date().toISOString() }),
    });

    return json({
      razorpayOrderId: rzpOrder.id, amountPaise: plan.amountPaise,
      receipt, studentCode,
    });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 400);
  }
});
