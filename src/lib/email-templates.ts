const BRAND = {
  name: "BAG'Oliya",
  color: "#4a2f23",
  accent: "#b96540",
  supportEmail: "support@bagoliya.com",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://bagoliya.vercel.app",
};

function layout({ title, preheader, children }: { title: string; preheader: string; children: string }) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#fbf8f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.5;">
  <div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf8f3;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e4d9cb;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:#4a2f23;padding:24px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-family:Georgia,serif;font-size:24px;font-weight:500;">${BRAND.name}</h1>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:32px;color:#2c2019;">
              ${children}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#f2ece3;padding:24px 32px;text-align:center;border-top:1px solid #e4d9cb;">
              <p style="margin:0 0 8px;font-size:13px;color:#6e5b4e;">
                ${BRAND.name} · Handwoven Filipino Artisanal Bags
              </p>
              <p style="margin:0;font-size:12px;color:#6e5b4e;">
                <a href="${BRAND.url}" style="color:#4a2f23;text-decoration:none;">${BRAND.url}</a> · 
                <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;text-decoration:none;">${BRAND.supportEmail}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function button({ url, label, variant = "primary" }: { url: string; label: string; variant?: "primary" | "outline" }) {
  const styles = variant === "primary"
    ? "background:#4a2f23;color:#ffffff;border:none;"
    : "background:transparent;color:#4a2f23;border:1px solid #4a2f23;";
  return `<a href="${url}" style="${styles}display:inline-block;padding:12px 24px;border-radius:999px;font-weight:500;font-size:14px;text-decoration:none;">${label}</a>`;
}

function orderItemRow({ name, qty, price }: { name: string; qty: number; price: number }) {
  return `<tr>
    <td style="padding:12px 0;border-bottom:1px solid #e4d9cb;color:#2c2019;">${name} × ${qty}</td>
    <td style="padding:12px 0;border-bottom:1px solid #e4d9cb;color:#2c2019;text-align:right;white-space:nowrap;">₱${price.toLocaleString("en-PH")}</td>
  </tr>`;
}

export function orderConfirmationEmail({
  orderId,
  customerName,
  items,
  total,
  deliveryTier,
  deliveryLabel,
  estimatedDelivery,
}: {
  orderId: string;
  customerName: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  deliveryTier: string;
  deliveryLabel: string;
  estimatedDelivery?: string;
}) {
  const itemsHtml = items.map(orderItemRow).join("");
  const deliveryIcons: Record<string, string> = {
    PICKUP: "🏪",
    LOCAL_RIDER: "🛵",
    COURIER: "📦",
  };
  const icon = deliveryIcons[deliveryTier] || "📦";

  return layout({
    title: `Order Confirmed — ${orderId}`,
    preheader: `Your order ${orderId} for ₱${total.toLocaleString("en-PH")} has been confirmed.`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Thank you, ${customerName}!</h2>
      <p style="margin:0 0 24px;color:#6e5b4e;font-size:15px;">Your order <strong>${orderId}</strong> has been confirmed and is being prepared by our artisan studios.</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
        ${itemsHtml}
        <tr>
          <td style="padding:16px 0 0;font-weight:600;color:#2c2019;">Total</td>
          <td style="padding:16px 0 0;font-weight:600;color:#2c2019;text-align:right;">₱${total.toLocaleString("en-PH")}</td>
        </tr>
      </table>

      <div style="background:#f8e7d1;border:1px solid #e4d9cb;border-radius:12px;padding:16px;margin-bottom:24px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:20px;">${icon}</span>
          <div>
            <div style="font-weight:600;color:#955a1d;">Delivery: ${deliveryLabel}</div>
            ${estimatedDelivery ? `<div style="font-size:13px;color:#6e5b4e;">Estimated: ${estimatedDelivery}</div>` : ""}
          </div>
        </div>
      </div>

      <p style="margin:0 0 16px;color:#6e5b4e;font-size:14px;">You'll receive another email when your order ships with tracking details.</p>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/orders`, label: "View Order" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Reply to this email or contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function orderShippedEmail({
  orderId,
  customerName,
  items,
  trackingNumber,
  trackingUrl,
  courier,
}: {
  orderId: string;
  customerName: string;
  items: { name: string; qty: number }[];
  trackingNumber?: string;
  trackingUrl?: string;
  courier?: string;
}) {
  const itemsHtml = items.map(i => `<li style="margin:4px 0;color:#2c2019;">${i.name} × ${i.qty}</li>`).join("");

  return layout({
    title: `Your Order Shipped — ${orderId}`,
    preheader: `Order ${orderId} is on the way!${trackingNumber ? ` Tracking: ${trackingNumber}` : ""}`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">It's on the way, ${customerName}!</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">Your order <strong>${orderId}</strong> has been shipped.</p>

      <ul style="margin:0 0 24px;padding-left:20px;color:#2c2019;">${itemsHtml}</ul>

      ${trackingNumber && trackingUrl ? `
        <div style="background:#e9f1e7;border:1px solid #cde5cd;border-radius:12px;padding:16px;margin-bottom:24px;">
          <div style="font-weight:600;color:#2c5a2a;margin-bottom:8px;">Track Your Shipment</div>
          <div style="font-family:monospace;font-size:13px;color:#2c2019;margin-bottom:12px;">${trackingNumber}</div>
          ${button({ url: trackingUrl, label: "Track Package", variant: "primary" })}
        </div>
      ` : trackingNumber ? `
        <div style="background:#e9f1e7;border:1px solid #cde5cd;border-radius:12px;padding:16px;margin-bottom:24px;">
          <div style="font-weight:600;color:#2c5a2a;margin-bottom:8px;">Tracking Number</div>
          <div style="font-family:monospace;font-size:13px;color:#2c2019;">${trackingNumber}</div>
          ${courier ? `<div style="font-size:13px;color:#6e5b4e;margin-top:4px;">Courier: ${courier}</div>` : ""}
        </div>
      ` : ""}

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/orders`, label: "View Order Details" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Reply to this email or contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function orderDeliveredEmail({
  orderId,
  customerName,
}: {
  orderId: string;
  customerName: string;
}) {
  return layout({
    title: `Order Delivered — ${orderId}`,
    preheader: `Your order ${orderId} has been delivered. Enjoy your handwoven bags!`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Delivered! 🎉</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">Your order <strong>${orderId}</strong> has been marked as delivered.</p>

      <div style="background:#e9f1e7;border:1px solid #cde5cd;border-radius:12px;padding:16px;margin-bottom:24px;text-align:center;">
        <div style="font-size:32px;margin-bottom:8px;">✅</div>
        <div style="font-weight:600;color:#2c5a2a;">Enjoy your handwoven pieces!</div>
      </div>

      <p style="margin:0 0 16px;color:#6e5b4e;font-size:14px;">We'd love to hear what you think. After using your bags, consider leaving a review to help other shoppers and support our artisans.</p>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/orders`, label: "View Order & Review" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Reply to this email or contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function sellerNewOrderEmail({
  sellerName,
  shopName,
  orderId,
  items,
  total,
  deliveryTier,
  deliveryLabel,
}: {
  sellerName: string;
  shopName: string;
  orderId: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  deliveryTier: string;
  deliveryLabel: string;
}) {
  const itemsHtml = items.map(orderItemRow).join("");

  return layout({
    title: `New Order for ${shopName} — ${orderId}`,
    preheader: `New order ${orderId} for ₱${total.toLocaleString("en-PH")} received.`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">New Order Received, ${sellerName}</h2>
      <p style="margin:0 0 8px;color:#6e5b4e;font-size:15px;">Studio: <strong>${shopName}</strong></p>
      <p style="margin:0 0 24px;color:#6e5b4e;font-size:15px;">Order <strong>${orderId}</strong> has been placed and payment is confirmed.</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
        ${itemsHtml}
        <tr>
          <td style="padding:16px 0 0;font-weight:600;color:#2c2019;">Your Earnings</td>
          <td style="padding:16px 0 0;font-weight:600;color:#2c2019;text-align:right;">₱${total.toLocaleString("en-PH")}</td>
        </tr>
      </table>

      <div style="background:#f8e7d1;border:1px solid #e4d9cb;border-radius:12px;padding:16px;margin-bottom:24px;">
        <div style="font-weight:600;color:#955a1d;margin-bottom:4px;">Delivery: ${deliveryLabel}</div>
        <div style="font-size:13px;color:#6e5b4e;">Please prepare items for ${deliveryTier === "PICKUP" ? "customer pickup" : deliveryTier === "LOCAL_RIDER" ? "rider pickup" : "courier pickup"}.</div>
      </div>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/seller`, label: "Go to Fulfillment Dashboard" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function welcomeEmail({
  name,
}: {
  name: string;
}) {
  return layout({
    title: `Welcome to ${BRAND.name}!`,
    preheader: `Thanks for joining ${BRAND.name} — handwoven Filipino artisanal bags.`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Welcome, ${name}!</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">You're now part of a community that connects regional Filipino artisans directly with mindful buyers.</p>

      <div style="background:#f2ece3;border:1px solid #e4d9cb;border-radius:12px;padding:16px;margin-bottom:24px;">
        <div style="font-weight:600;color:#2c2019;margin-bottom:8px;">What you can do:</div>
        <ul style="margin:0;padding-left:20px;color:#6e5b4e;font-size:14px;">
          <li>Browse handwoven bags from artisan studios across the Philippines</li>
          <li>Track orders from weaving to your doorstep</li>
          <li>Save favorites to your wishlist</li>
          <li>Leave reviews after delivery</li>
        </ul>
      </div>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/catalog`, label: "Start Shopping" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Reply to this email or contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function passwordResetEmail({
  name,
  resetUrl,
  expiresHours = 24,
}: {
  name: string;
  resetUrl: string;
  expiresHours?: number;
}) {
  return layout({
    title: `Reset Your ${BRAND.name} Password`,
    preheader: `Click the link to reset your password. Expires in ${expiresHours} hours.`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Password Reset, ${name}</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">You requested to reset your password. Click the button below to create a new one.</p>

      <div style="text-align:center;margin:32px 0;">
        ${button({ url: resetUrl, label: "Reset Password" })}
      </div>

      <p style="margin:0 0 8px;font-size:13px;color:#6e5b4e;">This link expires in <strong>${expiresHours} hours</strong>.</p>
      <p style="margin:0 0 16px;font-size:13px;color:#6e5b4e;">If you didn't request this, you can safely ignore this email — your password won't change.</p>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function orderCancelledEmail({
  orderId,
  customerName,
  refundNote,
}: {
  orderId: string;
  customerName: string;
  refundNote?: string;
}) {
  return layout({
    title: `Order Cancelled — ${orderId}`,
    preheader: `Your order ${orderId} has been cancelled.${refundNote ? ` ${refundNote}` : ""}`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Order Cancelled, ${customerName}</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">Your order <strong>${orderId}</strong> has been cancelled.</p>

      <div style="background:#faeae3;border:1px solid #f5c6bf;border-radius:12px;padding:16px;margin-bottom:24px;">
        <div style="font-weight:600;color:#9c3825;">↩️ Refund</div>
        <p style="margin:8px 0 0;font-size:13px;color:#6e5b4e;">
          ${refundNote || "If you paid online, the refund will be processed to your original payment method within 5–10 business days."}
        </p>
      </div>

      <p style="margin:0 0 16px;color:#6e5b4e;font-size:14px;">The items have been returned to inventory and are available for other customers.</p>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `${BRAND.url}/catalog`, label: "Continue Shopping" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function passwordChangedEmail({
  name,
}: {
  name: string;
}) {
  return layout({
    title: `Your ${BRAND.name} Password Was Changed`,
    preheader: `Your password was successfully updated.`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">Password Updated, ${name}</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">Your password has been successfully changed.</p>

      <div style="background:#f8e7d1;border:1px solid #e4d9cb;border-radius:12px;padding:16px;margin-bottom:24px;">
        <div style="font-weight:600;color:#955a1d;">🔒 Security Note</div>
        <p style="margin:8px 0 0;font-size:13px;color:#6e5b4e;">If you didn't make this change, please contact us immediately at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">Questions? Contact us at <a href="mailto:${BRAND.supportEmail}" style="color:#4a2f23;">${BRAND.supportEmail}</a>.</p>
    `,
  });
}

export function renderContactFormEmail({
  name,
  email,
  subject,
  message,
}: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  return layout({
    title: `Contact Form: ${subject}`,
    preheader: `New message from ${name} (${email})`,
    children: `
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;color:#2c2019;">New Contact Form Submission</h2>
      <p style="margin:0 0 16px;color:#6e5b4e;font-size:15px;">Received via the website contact form.</p>

      <div style="background:#f2ece3;border:1px solid #e4d9cb;border-radius:12px;padding:16px;margin-bottom:24px;">
        <p style="margin:0 0 8px;font-size:13px;color:#6e5b4e;"><strong>Name:</strong> ${name}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#6e5b4e;"><strong>Email:</strong> ${email}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#6e5b4e;"><strong>Subject:</strong> ${subject}</p>
        <p style="margin:0;font-size:13px;color:#6e5b4e;"><strong>Message:</strong></p>
        <p style="margin:8px 0 0;font-size:14px;color:#2c2019;white-space:pre-wrap;">${message}</p>
      </div>

      <div style="text-align:center;margin-bottom:24px;">
        ${button({ url: `mailto:${email}?subject=Re:%20${encodeURIComponent(subject)}`, label: "Reply to ${name}", variant: "primary" })}
      </div>

      <p style="margin:0;font-size:13px;color:#6e5b4e;">This message was sent from the BAG'Oliya contact form.</p>
    `,
  });
}