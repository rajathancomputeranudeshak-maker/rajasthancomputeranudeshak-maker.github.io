// razorpay-webhook — phone band ho jaye tab bhi plan chalu / refund record.
// Deploy: Supabase Edge Functions me isi naam se, JWT verification OFF
// (Razorpay login nahi karta; suraksha webhook signature se hai).
// Razorpay Dashboard > Settings > Webhooks me ye URL + wahi secret jo
// Supabase secret RAZORPAY_WEBHOOK_SECRET me hai. Events:
//   payment.captured, payment.failed, order.paid,
//   refund.created, refund.processed, refund.failed
import { env, hmacHex, json, safeEqual, sb } from "../_shared/payment.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST chahiye" }, 405);
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const eventId = req.headers.get("x-razorpay-event-id") || "";
  try {
    // Signature raw body par (webhook secret se — API secret se alag hai)
    const expected = await hmacHex(env("RAZORPAY_WEBHOOK_SECRET"), raw);
    if (!safeEqual(expected, signature)) return json({ error: "signature galat" }, 401);

    const body = JSON.parse(raw);
    const type = String(body.event || "");
    const payment = body?.payload?.payment?.entity || null;
    const refund = body?.payload?.refund?.entity || null;

    // Ek event ek hi baar (Razorpay retry karta hai, wahi event-id aata hai).
    // Record kaam ho jaane KE BAAD hota hai: beech me galti ho to retry par
    // kaam dobara hoga (plan lagana idempotent hai, din dobara nahi badhenge)
    if (eventId) {
      const seen = await sb(`payment_events?event_id=eq.${encodeURIComponent(eventId)}&select=event_id`);
      if (seen?.length) return json({ ok: true, duplicate: true });
    }

    if ((type === "payment.captured" || type === "order.paid") && payment?.order_id) {
      await sb("rpc/apply_payment_success", {
        method: "POST",
        body: JSON.stringify({
          p_razorpay_order_id: payment.order_id,
          p_razorpay_payment_id: payment.id,
          p_amount_paise: payment.amount,
        }),
      });
    } else if (type === "payment.failed" && payment?.order_id) {
      // Sirf tab fail likho jab plan chalu na hua ho — late authorisation
      // me fail ke baad captured bhi aa sakta hai, wo jeetega
      await sb(
        `payment_orders?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&status=eq.created`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: "failed", razorpay_payment_id: payment.id,
            updated_at: new Date().toISOString(),
          }),
        },
      );
    } else if ((type === "refund.processed" || type === "refund.created") && refund?.payment_id) {
      await sb("rpc/apply_payment_refund", {
        method: "POST",
        body: JSON.stringify({
          p_razorpay_payment_id: refund.payment_id,
          p_refund_id: refund.id,
          p_refund_amount_paise: refund.amount,
        }),
      });
    }
    if (eventId) {
      await sb("payment_events", {
        method: "POST",
        body: JSON.stringify({ event_id: eventId, event_type: type, payload: body }),
      }).catch(() => {});
    }
    return json({ ok: true });
  } catch (e) {
    // 500 = Razorpay dobara bhejega; kaam idempotent hai isliye
    // dobara aane par plan ke din dobara nahi badhenge
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
