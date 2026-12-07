import nodemailer from "nodemailer";

let transporter;
const getTransporter = () =>
  (transporter ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  }));

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => `$${Number(n || 0).toFixed(2)}`;

// Email clients often can't render .webp, so those are served as JPG through
// a public image proxy (product images are public; nothing private is sent).
const emailImage = (url) => {
  if (!/^https?:\/\//.test(url || "")) return "";
  if (/\.webp(\?|$)/i.test(url)) {
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=112&h=112&fit=cover&output=jpg`;
  }
  return url;
};

const itemRow = (i, idx, cids) => {
  const list = Number(i.price) * i.quantity;
  const net = list * (1 - (Number(i.discountPercent) || 0) / 100);
  const cid = cids?.[idx];
  const img = cid
    ? `<img src="cid:${cid}" width="56" height="56" alt="${esc(i.title)}" style="display:block;border-radius:10px;background:#f1f5f9;object-fit:cover"/>`
    : "";
  const size = i.size ? ` &middot; Size ${esc(i.size)}` : "";
  return `<tr>
    <td width="68" style="padding:14px 0;border-bottom:1px solid #eef0f3;vertical-align:middle">${img}</td>
    <td style="padding:14px 8px;border-bottom:1px solid #eef0f3;vertical-align:middle">
      <div style="font-size:14px;font-weight:700;color:#0f172a">${esc(i.title)}</div>
      <div style="font-size:12px;color:#64748b;margin-top:2px">Qty ${i.quantity}${size}</div>
    </td>
    <td align="right" style="padding:14px 0;border-bottom:1px solid #eef0f3;vertical-align:middle;font-size:14px;font-weight:700;color:#0f172a;white-space:nowrap">${money(net)}</td>
  </tr>`;
};

const totalLine = (label, value, color = "#475569") =>
  `<tr><td style="padding:4px 0;font-size:14px;color:${color}">${label}</td><td align="right" style="padding:4px 0;font-size:14px;color:${color}">${value}</td></tr>`;

const infoCard = (title, name, text) => `
  <div style="background:#f8fafc;border:1px solid #eef0f3;border-radius:14px;padding:14px 16px">
    <div style="font-size:11px;letter-spacing:1px;color:#94a3b8;font-weight:700;margin-bottom:6px">${title}</div>
    <div style="font-size:14px;font-weight:700;color:#0f172a">${name}</div>
    <div style="font-size:13px;color:#475569;line-height:1.5;margin-top:2px">${text}</div>
  </div>`;

const orderHtml = (order, cids) => {
  const a = order.address || {};
  const shortId = String(order._id).slice(-8).toUpperCase();
  const placed = new Date(order.createdAt || Date.now()).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const siteUrl = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
  const isCash = order.paymentMethod === "Cash";

  const items = order.items || [];
  const gross = items.reduce((n, i) => n + Number(i.price) * i.quantity, 0);
  const couponDiscount = Number(order.coupon?.discount) || 0;
  const itemSavings = Math.max(0, gross - (Number(order.finalPrice) + couponDiscount));

  const totals = [
    itemSavings > 0.005 ? totalLine("Subtotal", money(gross)) + totalLine("Discount", "-" + money(itemSavings), "#16a34a") : "",
    couponDiscount > 0 ? totalLine(`Coupon (${esc(order.coupon.code)})`, "-" + money(couponDiscount), "#16a34a") : "",
    totalLine("Shipping", "Free"),
  ].join("");

  const trackBtn = siteUrl
    ? `<tr><td align="center" style="padding:16px 32px 0">
        <a href="${siteUrl}/track-order" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 32px;border-radius:12px">Track my order</a>
      </td></tr>`
    : "";

  return `
  <div style="background:#f3f4f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden">
      <tr><td style="background:#0f172a;padding:22px 32px">
        <span style="background:#f97316;color:#fff;font-size:20px;font-weight:800;padding:3px 10px;border-radius:8px">Pak</span>
        <span style="color:#fff;font-size:20px;font-weight:800;margin-left:6px">Bazar</span>
      </td></tr>

      <tr><td align="center" style="padding:36px 32px 8px">
        <div style="width:56px;height:56px;line-height:56px;border-radius:50%;background:#22c55e;color:#fff;font-size:30px;font-weight:700;margin:0 auto 16px">&#10003;</div>
        <h1 style="margin:0 0 8px;font-size:24px;color:#0f172a">Thank you, ${esc(a.firstName)}!</h1>
        <p style="margin:0;font-size:15px;color:#64748b;line-height:1.5">Your order has been received and is being processed.</p>
      </td></tr>

      <tr><td style="padding:24px 32px 8px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #eef0f3;border-radius:14px">
          <tr>
            <td style="padding:14px 18px"><div style="font-size:11px;letter-spacing:1px;color:#94a3b8;font-weight:700">ORDER NUMBER</div><div style="font-size:16px;font-weight:800;color:#0f172a;margin-top:2px">#${shortId}</div></td>
            <td align="right" style="padding:14px 18px"><div style="font-size:11px;letter-spacing:1px;color:#94a3b8;font-weight:700">PLACED ON</div><div style="font-size:14px;font-weight:700;color:#0f172a;margin-top:2px">${placed}</div></td>
          </tr>
        </table>
      </td></tr>

      <tr><td style="padding:16px 32px 0">
        <div style="font-size:11px;letter-spacing:1px;color:#94a3b8;font-weight:700;margin-bottom:4px">ORDER SUMMARY</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items.map((i, idx) => itemRow(i, idx, cids)).join("")}</table>
      </td></tr>

      <tr><td style="padding:12px 32px 0">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${totals}
          <tr>
            <td style="padding:12px 0 0;border-top:2px solid #0f172a;font-size:17px;font-weight:800;color:#0f172a">Total</td>
            <td align="right" style="padding:12px 0 0;border-top:2px solid #0f172a;font-size:20px;font-weight:800;color:#0f172a">${money(order.finalPrice)}</td>
          </tr>
        </table>
      </td></tr>

      <tr><td style="padding:24px 32px 8px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="50%" valign="top" style="padding-right:8px">${infoCard(
            "DELIVER TO",
            `${esc(a.firstName)} ${esc(a.lastName)}`,
            `${esc(a.address)}<br/>${esc(a.city)}<br/>${esc(a.phone)}`,
          )}</td>
          <td width="50%" valign="top" style="padding-left:8px">${infoCard(
            "PAYMENT",
            isCash ? "Cash on delivery" : esc(order.paymentMethod),
            isCash ? `Please keep ${money(order.finalPrice)} ready when your order arrives.` : "Paid online.",
          )}</td>
        </tr></table>
      </td></tr>

      ${trackBtn}

      <tr><td align="center" style="padding:24px 32px 28px">
        <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6">Questions? Just reply to this email and quote order #${shortId}.<br/>&copy; ${new Date().getFullYear()} Pak Bazar</p>
      </td></tr>
    </table>
  </div>`;
};

// Order confirmation receipt. Never throws: a mail failure must not fail the order.
export const sendOrderEmail = async (order) => {
  try {
    const to = order.address?.email;
    if (!to) return { success: false, message: "No recipient" };
    const shortId = String(order._id).slice(-8).toUpperCase();

    // Attach product thumbnails inline (CID) so they show even when the mail
    // client blocks or can't load remote/.webp images. Best-effort per item.
    const attachments = [];
    const cids = [];
    await Promise.all(
      (order.items || []).map(async (i, idx) => {
        const url = emailImage(i.image);
        if (!url) return;
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
          if (!res.ok) return;
          const type = res.headers.get("content-type") || "";
          if (!type.startsWith("image/") || type.includes("webp")) return;
          const cid = `item${idx}@pakbazar`;
          attachments.push({ filename: `item${idx}.jpg`, content: Buffer.from(await res.arrayBuffer()), cid, contentType: type });
          cids[idx] = cid;
        } catch {
          /* no thumbnail for this item */
        }
      }),
    );

    await getTransporter().sendMail({
      from: `"Pak Bazar" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Order confirmed #${shortId} - Pak Bazar`,
      html: orderHtml(order, cids),
      attachments,
    });
    return { success: true };
  } catch (error) {
    console.error("Order email failed:", error.message);
    return { success: false, message: "Failed to send email" };
  }
};

const OTP_MINUTES = 5;

const otpHtml = (otp, name) => {
  const digits = String(otp)
    .split("")
    .map(
      (d) =>
        `<td style="padding:0 5px"><div style="width:52px;height:64px;line-height:64px;text-align:center;font-size:32px;font-weight:800;color:#0f172a;background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px">${esc(d)}</div></td>`,
    )
    .join("");

  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Your Pak Bazar verification code is ${esc(otp)}. It expires in ${OTP_MINUTES} minutes.</div>
  <div style="background:#f3f4f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden">
      <tr><td style="background:#0f172a;padding:22px 32px">
        <span style="background:#f97316;color:#fff;font-size:20px;font-weight:800;padding:3px 10px;border-radius:8px">Pak</span>
        <span style="color:#fff;font-size:20px;font-weight:800;margin-left:6px">Bazar</span>
      </td></tr>

      <tr><td style="padding:36px 32px 8px">
        <h1 style="margin:0 0 12px;font-size:24px;color:#0f172a">Verify your email address</h1>
        <p style="margin:0;font-size:15px;color:#475569;line-height:1.6">${name ? `Hi ${esc(name)}, ` : "Hi, "}thanks for signing up with Pak Bazar. Enter the code below to confirm your email and finish creating your account.</p>
      </td></tr>

      <tr><td align="center" style="padding:28px 32px 8px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>${digits}</tr></table>
        <p style="margin:18px 0 0;font-size:14px;color:#64748b">This code expires in <b style="color:#0f172a">${OTP_MINUTES} minutes</b>.</p>
      </td></tr>

      <tr><td style="padding:24px 32px 8px">
        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:14px 16px;font-size:13px;color:#9a3412;line-height:1.5">
          <b>Keep this code private.</b> Pak Bazar will never ask you for it by phone, chat or email.
        </div>
      </td></tr>

      <tr><td align="center" style="padding:24px 32px 28px">
        <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6">Didn’t create a Pak Bazar account? You can safely ignore this email — no account will be activated.<br/>&copy; ${new Date().getFullYear()} Pak Bazar</p>
      </td></tr>
    </table>
  </div>`;
};

export const sendOtpEmail = async (to, otp, name) => {
  try {
    await getTransporter().sendMail({
      from: `"Pak Bazar" <${process.env.EMAIL_USER}>`,
      to,
      subject: `${otp} is your Pak Bazar verification code`,
      text: [
        `${name ? `Hi ${name},` : "Hi,"}`,
        "",
        "Thanks for signing up with Pak Bazar.",
        `Your verification code is: ${otp}`,
        `It expires in ${OTP_MINUTES} minutes.`,
        "",
        "Keep this code private. Pak Bazar will never ask you for it.",
        "If you did not create an account, you can ignore this email.",
      ].join("\n"),
      html: otpHtml(otp, name),
    });
    return { success: true };
  } catch (error) {
    console.error("Email send failed:", error.message);
    return { success: false, message: "Failed to send email" };
  }
};
