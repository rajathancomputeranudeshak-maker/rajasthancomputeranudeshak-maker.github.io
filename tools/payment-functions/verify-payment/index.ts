// verify-payment — Checkout ke baad server-jaanch.
// Signature + Razorpay se payment ki pushti + amount match, tabhi plan.
// Deploy: Supabase Edge Functions me isi naam se, JWT verification ON.
import {
  cors, env, hmacHex, json, razorpay, requireUser, safeEqual, sb,
} from "../_shared/payment.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST chahiye" }, 405);
  try {
    const user = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    const orderId = String(body.razorpay_order_id || "");
    const paymentId = String(body.razorpay_payment_id || "");
    const signature = String(body.razorpay_signature || "");
    if (!orderId || !paymentId || !signature) {
      return json({ error: "Payment jaankari adhoori hai" }, 400);
    }

    // 1) Signature jaanch (API key secret se)
    const expected = await hmacHex(env("RAZORPAY_KEY_SECRET"), `${orderId}|${paymentId}`);
    if (!safeEqual(expected, signature)) {
      return json({ error: "Payment jaanch fail — paisa kata ho to Student ID + screenshot helpline par bhejo" }, 400);
    }

    // 2) Order apna hai ya nahi
    const rows = await sb(`payment_orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}&select=*`);
    const order = rows?.[0];
    if (!order) return json({ error: "Order nahi mila — helpline par screenshot bhejo" }, 404);
    if (order.user_id !== user.id) return json({ error: "Ye order is khate ka nahi hai" }, 403);

    // 3) Razorpay se seedhi pushti: payment captured + amount wahi
    const payment = await razorpay(`payments/${encodeURIComponent(paymentId)}`);
    if (payment.order_id !== orderId) return json({ error: "Payment order se match nahi" }, 400);
    if (payment.amount !== order.amount_paise) return json({ error: "Amount match nahi" }, 400);
    if (payment.status !== "captured") {
      return json({
        error: `Payment abhi "${payment.status}" hai, pakka nahi hua. Thodi der me profile me sthiti dekho; paisa kata ho aur plan na chale to helpline par screenshot bhejo.`,
      }, 409);
    }

    // 4) Plan chalu (ek payment = ek baar; dobara aaye to din nahi badhenge)
    const applied = await sb("rpc/apply_payment_success", {
      method: "POST",
      body: JSON.stringify({
        p_razorpay_order_id: orderId,
        p_razorpay_payment_id: paymentId,
        p_amount_paise: payment.amount,
      }),
    });
    return json({
      ok: true, already: !!applied?.already,
      paidUntil: applied?.paid_until || null,
      receipt: order.receipt, studentCode: order.student_code,
    });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 400);
  }
});
