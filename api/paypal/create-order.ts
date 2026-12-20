import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAccessToken, PAYPAL_API_BASE } from "../_lib/paypal.js";
import {
  computeShipping,
  type ShippingClass,
} from "../../src/lib/shippingRates.js";

interface CartItemInput {
  id: string;
  name?: string;
  title?: string | null;
  price: number;
  currency?: string;
  quantity: number;
  shippingClass?: ShippingClass;
}

const MAX_QUANTITY_PER_ITEM = 50;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const items: CartItemInput[] = Array.isArray(req.body?.items) ? req.body.items : [];

    if (items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const currency = (items[0].currency || "USD").toUpperCase();

    for (const item of items) {
      if (!item.id || typeof item.price !== "number" || item.price <= 0) {
        return res.status(400).json({ error: `Invalid price for item: ${item.id}` });
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0 || item.quantity > MAX_QUANTITY_PER_ITEM) {
        return res.status(400).json({ error: `Invalid quantity for item: ${item.id}` });
      }
      if ((item.currency || "USD").toUpperCase() !== currency) {
        return res.status(400).json({ error: "All cart items must share the same currency" });
      }
    }

    const itemTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Destination shipping is not known until the buyer picks a
    // shipping address inside PayPal. The order starts on the United
    // States shipping rule (free at $35 or more, flat $4.95 under,
    // $1.95 for paper only), and /api/paypal/update-order-tax
    // patches the real shipping in from the buttons'
    // onShippingAddressChange callback. Tax and duties are included in
    // the price (her call, 2026-12-19), so tax_total stays 0 and
    // the breakdown sums to the charged value:
    // item_total + shipping = value.
    // Each item's shipping class rides in custom_id so the patch
    // endpoint can tell a paper only order from a parcel order
    // without trusting the client a second time.
    const destination = req.body?.destination === "international" ? "international" : "us";
    const shippingTotal = computeShipping(destination, itemTotal, items);
    const taxTotal = 0;
    const total = Math.round((itemTotal + shippingTotal + taxTotal) * 100) / 100;
    if (Math.abs(total - (itemTotal + shippingTotal + taxTotal)) > 0.001) {
      return res.status(500).json({ error: "Order totals do not reconcile" });
    }
    const shippingClasses = items
      .map((item) => (item.shippingClass === "parcel" ? "parcel" : "flat"))
      .join(",");

    const accessToken = await getAccessToken();

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: currency,
              value: total.toFixed(2),
              breakdown: {
                item_total: { currency_code: currency, value: itemTotal.toFixed(2) },
                shipping: { currency_code: currency, value: shippingTotal.toFixed(2) },
                tax_total: { currency_code: currency, value: taxTotal.toFixed(2) },
              },
            },
            custom_id: `ship:${shippingClasses}`.slice(0, 127),
            items: items.map((item) => ({
              name: (item.title || item.name || item.id).slice(0, 127),
              unit_amount: { currency_code: currency, value: item.price.toFixed(2) },
              quantity: String(item.quantity),
            })),
          },
        ],
      }),
    });

    if (!orderResponse.ok) {
      const errorBody = await orderResponse.text();
      console.error("PayPal create order failed:", errorBody);
      return res.status(502).json({ error: "Failed to create PayPal order" });
    }

    const order = (await orderResponse.json()) as { id: string };
    return res.status(200).json({ id: order.id });
  } catch (error) {
    console.error("create-order error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
