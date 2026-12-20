import deliveryJpg from "@/assets/delivery.jpg";
import deliveryExampleOrderPng from "@/assets/delivery_example order.png";
import { usePageMeta } from "@/hooks/usePageMeta";
import { DELIVERY_CUSTOMS_NOTE, DELIVERY_TIERS } from "@/lib/deliveryTiers";

// Placeholder template: replace name, message, tracking link and product names per order
const customerName = "[Customer Name]";
const trackingNumber = "[Tracking Number]";
const trackingLink = "[Tracking Link]";
const carrier = "USPS Priority Mail International";
const estimatedArrivalHtml = DELIVERY_TIERS.map((t) => `${t.en}: ${t.daysEn}`).join("<br>");
// Package contents: one row per item, replace image, name and detail per order
const packageItems = [
  { image: "https://www.chunwangshop.com/watercolors/07/main-wm-20261219.jpg", name: "[Product Name 1]", detail: "[Option, quantity]" },
  { image: "https://www.chunwangshop.com/watercolors/03/cover-wm-20261219.jpg", name: "[Product Name 2]", detail: "[Option, quantity]" },
  { image: "https://www.chunwangshop.com/watercolors/01/cover-wall-wm-20261219.jpg", name: "[Product Name 3]", detail: "[Option, quantity]" },
];
const packageItemsHtml = `<table class="package-table" cellpadding="0" cellspacing="0" role="presentation">${packageItems
  .map(
    (item) =>
      `<tr><td class="package-thumb-cell"><img class="package-thumb" src="${item.image}" alt="" width="64" height="64" /></td><td class="package-name-cell"><div class="package-name">${item.name}</div><div class="package-detail">${item.detail}</div></td></tr>`,
  )
  .join("")}</table>`;

// Order progress marker: set currentStep per order (1 to 4)
const currentStep = 3;
const deliverySteps = [
  { en: "Order confirmed,<br>production started", zh: "订单确认，开始制作" },
  { en: "Packed", zh: "打包完成" },
  { en: "Shipped", zh: "已寄出" },
  { en: "Delivered", zh: "已送达" },
];
// Table layout, not flex, so email clients render the same as the page
const deliveryStepsHtml = `<table class="order-steps" cellpadding="0" cellspacing="0" role="presentation"><tr>${deliverySteps
  .map((step, index) => {
    const done = index < currentStep;
    const left = index === 0 ? "transparent" : done ? "#f47bbc" : "#f8cfe3";
    const right = index === deliverySteps.length - 1 ? "transparent" : index < currentStep - 1 ? "#f47bbc" : "#f8cfe3";
    const line = `background-image:linear-gradient(${left}, ${left}),linear-gradient(${right}, ${right});background-size:calc(50% - 20px) 3px,calc(50% - 20px) 3px;background-position:0 15px,100% 15px;background-repeat:no-repeat`;
    const cell = `<td class="order-step ${done ? "done" : "todo"}" style="${line}"><span class="order-step-dot">${done ? "✓" : ""}</span><span class="order-step-label">${step.en}</span><span class="order-step-label-zh">${step.zh}</span></td>`;
    const connector =
      index < deliverySteps.length - 1
        ? `<td class="order-step-connector ${index < currentStep - 1 ? "done" : ""}"><span class="order-step-line"></span></td>`
        : "";
    return cell + connector;
  })
  .join("")}</tr></table>`;

const deliveryHtml = `<!DOCTYPE html>
<!-- saved from url=(0065)file:///Users/chunwangpersonallaptop/Downloads/package-email.html -->
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>Your Package Is On Its Way</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

  <!--[if mso]>
  <noscript>
    <xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml>
  </noscript>
  <![endif]-->

  <style>
    /* Reset */
    * { box-sizing: border-box; }
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }

    body {
      font-family: 'Space Mono', 'Courier New', monospace;
      font-size: 16px;
    }

    /* ===== EMAIL CHROME ===== */
    .email-wrapper {
      background-color: #ffffff;
      font-family: 'Space Mono', 'Courier New', monospace;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
    }
    .email-header {
      background: #ffffff;
      padding: 28px 32px 20px;
      border-bottom: 1px solid #d42b1a;
    }
    .email-header-logo {
      font-family: 'Bebas Neue', 'Arial Narrow', Arial, sans-serif;
      font-size: 26px;
      letter-spacing: 6px;
      color: #d42b1a;
      text-decoration: none;
    }
    .email-header-subtitle {
      font-size: 12px;
      color: #000000;
      letter-spacing: 3px;
      margin-top: 3px;
      text-transform: uppercase;
    }
    .email-body {
      background: #ffffff;
      padding: 32px;
    }
    .email-greeting {
      font-size: 15px;
      color: #000000;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .email-headline {
      font-family: Aileron, Helvetica, Arial, sans-serif;
      font-weight: 700;
      letter-spacing: 0.01em;
      font-size: 30px;
      color: #000000;
      line-height: 1.1;
      margin-bottom: 20px;
    }
    .email-headline span { color: #d42b1a; }
    .email-body-text {
      font-size: 15px;
      line-height: 1.9;
      color: #000000;
      margin-bottom: 28px;
      letter-spacing: 0.5px;
    }

    /* Order progress marker: table cells, connector line sits between dots only */
    .order-steps {
      width: 100%;
      border-collapse: collapse;
      margin: 4px 0 30px;
    }
    .order-step {
      width: 22%;
      text-align: center;
      vertical-align: top;
      padding: 0;
      background-size: 100% 3px;
      background-position: 0 15px;
      background-repeat: no-repeat;
    }
    .order-step-connector {
      vertical-align: top;
      padding: 15px 0 0;
    }
    .order-step-line {
      display: block;
      height: 3px;
      border-radius: 2px;
      background: #f8cfe3;
    }
    .order-step-connector.done .order-step-line { background: #f47bbc; }
    .order-step-dot {
      display: block;
      width: 32px;
      height: 32px;
      margin: 0 auto 10px;
      border-radius: 50%;
      background: #f47bbc;
      color: #ffffff;
      font-family: Helvetica, Arial, sans-serif;
      font-size: 16px;
      font-weight: 700;
      line-height: 32px;
      text-align: center;
    }
    .order-step.todo .order-step-dot { background: #fbe3ef; }
    .order-step-label {
      display: block;
      min-height: 36px;
      font-family: Helvetica, Arial, sans-serif;
      font-size: 13px;
      line-height: 1.35;
      color: #000000;
      padding: 0 2px;
    }
    .order-step-label-zh {
      display: block;
      font-family: Helvetica, Arial, sans-serif;
      font-size: 12px;
      line-height: 1.5;
      color: #000000;
      margin-top: 2px;
    }
    @media only screen and (max-width: 480px) {
      .email-body { padding: 24px 18px; }
      .order-step-label { font-size: 11px; min-height: 46px; padding: 0 1px; }
      .order-step-label-zh { font-size: 11px; }
    }

    /* Tracking info box */
    .tracking-box {
      border: 1px solid #d42b1a;
      background: #ffffff;
      padding: 18px 22px;
      margin-bottom: 28px;
    }
    .tracking-label {
      font-size: 12px;
      color: #000000;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .tracking-number {
      font-size: 20px;
      color: #000000;
      letter-spacing: 3px;
      font-weight: 700;
    }
    .tracking-row {
      display: flex;
      justify-content: space-between;
      margin-top: 14px;
      gap: 10px;
    }
    .tracking-field { flex: 1; }
    .tracking-field-label {
      font-size: 11px;
      color: #000000;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 3px;
    }
    .tracking-field-value {
      font-size: 14px;
      color: #000000;
      letter-spacing: 1px;
    }

    /* CTA Button */
    .cta-btn {
      display: inline-block;
      background: #d42b1a;
      color: #ffffff !important;
      text-decoration: none;
      font-family: Helvetica, Arial, sans-serif;
      font-weight: 400;
      text-transform: none;
      letter-spacing: 0.05em;
      font-size: 16px;
      padding: 14px 36px;
      margin-bottom: 32px;
          }
    .cta-btn:link,
    .cta-btn:visited,
    .cta-btn:hover,
    .cta-btn:active {
      text-decoration: none !important;
    }

    .divider {
      height: 1px;
      background: #d42b1a;
      margin: 20px 0;
    }

    .email-footer {
      background: #ffffff;
      padding: 24px 32px;
      border-top: 1px solid #d42b1a;
    }
    /* Attachment note */
    .attached-note {
      border: 1px dashed #000000;
      background: #ffffff;
      padding: 14px 18px 16px;
      margin-bottom: 28px;
      transform: rotate(-0.75deg);
    }
    .attached-note-label {
      font-family: Helvetica, Arial, sans-serif;
      font-weight: 400;
      font-size: 14px;
      letter-spacing: 0.05em;
      text-transform: none;
      color: #000000;
      margin-bottom: 8px;
    }
    .attached-note-body {
      font-family: Helvetica, Arial, sans-serif;
      font-weight: 400;
      font-size: 14px;
      line-height: 1.65;
      letter-spacing: 0.05em;
      text-transform: none;
      color: #000000;
    }
    .attached-note-body strong { color: #000000; font-weight: 400; }

    .package-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    .package-table td { padding: 8px 0; border-top: 1px solid #f3d7e6; vertical-align: middle; }
    .package-table tr:first-child td { border-top: 0; }
    .package-thumb-cell { width: 76px; }
    .package-thumb { display: block; width: 64px; height: 64px; object-fit: cover; border-radius: 6px; }
    .package-name { font-family: Aileron, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.45; color: #000000; }
    .package-detail { font-family: Aileron, Helvetica, Arial, sans-serif; font-size: 13px; line-height: 1.45; color: #555555; margin-top: 2px; }
    .footer-text {
      font-size: 12px;
      color: #000000;
      letter-spacing: 1.5px;
      line-height: 1.8;
      text-transform: none;
      font-family: Helvetica, Arial, sans-serif;
    }
    .footer-links {
      margin-top: 10px;
      font-size: 12px;
      letter-spacing: 1.5px;
      font-family: Helvetica, Arial, sans-serif;
    }
    .footer-links a {
      color: #d42b1a;
      text-decoration: none;
      margin-right: 16px;
    }
    .footer-brand {
      margin-top: 28px;
      font-family: Helvetica, Arial, sans-serif;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
      color: #000000;
    }

    /* HOW TO USE notice */
    .how-to-use {
      background: #ffffff;
      border-left: 4px solid #d42b1a;
      padding: 14px 18px;
      font-family: Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1;
      color: #000000;
      margin: 20px auto;
      max-width: 600px;
    }
    .how-to-use * {
      font-family: Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1;
    }
    .how-to-use strong { color: #d42b1a; }
    .how-to-use code { background: #ffffff; padding: 1px 5px; border-radius: 3px; font-size: 16px; line-height: 1; }
  </style>
</head>
<body style="margin:0;padding:20px 0;background:#ffffff;">

  <div class="email-wrapper">
    <div class="email-container">

      <!-- HEADER -->
      <div class="email-header">
        <div class="email-header-logo"></div>
        <div class="email-header-subtitle"></div>
      </div>
      <!-- EMAIL BODY -->
      <div class="email-body">
        <div style="margin-bottom:36px;">
          <img src="${deliveryJpg}" alt="Your package is on its way" style="display:block;width:100%;height:auto;" />
        </div>

      

        <div class="email-greeting"><span style="font-family: Helvetica, Arial, sans-serif;">Hi ${customerName},</span></div>
        <div class="email-headline">Your order<br>has <span>shipped</span> 📦</div>
        <div class="email-body-text">[Your message here]<br>Packed by hand in New York, with a certificate or label in the parcel. Thank you for giving this work a home.</div>

        ${deliveryStepsHtml}

        <div class="tracking-box">
          <div class="tracking-label">Tracking number</div>
          <div class="tracking-number">${trackingNumber}</div>
          <div class="tracking-row">
            <div class="tracking-field"><div class="tracking-field-label">Carrier</div><div class="tracking-field-value">${carrier}</div></div>
            <div class="tracking-field"><div class="tracking-field-label">Estimated arrival</div><div class="tracking-field-value">${estimatedArrivalHtml}<br>${DELIVERY_CUSTOMS_NOTE.en}</div></div>
          </div>
        </div>

        <a href="${trackingLink}" target="_blank" rel="noopener noreferrer" class="cta-btn">Track Your Package</a>

        <div class="attached-note">
          <div class="attached-note-label">📦 In this package</div>
          ${packageItemsHtml}
        </div>

        <div class="footer-text">
        <!--Great news, your package has left our facility and is making its way to you across the tundra. 
       -->
        Any questions about your order? Please reply directly to this email.
        </div>
      </div>

      <!-- FOOTER -->
      <div class="email-footer">
      
       <div class="footer-links">
          <a target="_blank" href="https://www.chunwangshop.com/">Visit Shop</a>
           <a target="_blank" href="https://www.instagram.com/chunwang.art">Follow Us</a>
            </div>
       <div class="footer-brand">chun wang studio</div>
      </div>

    </div>
  </div>



</body></html>`;

const Delivery = () => {
  usePageMeta({
    title: "Delivery",
    description: "Internal shipping notification template.",
    path: "/delivery",
    noindex: true,
  });

  return (
    <iframe
      title="Delivery"
      srcDoc={deliveryHtml}
      className="h-screen w-full border-0"
    />
  );
};

export default Delivery;
