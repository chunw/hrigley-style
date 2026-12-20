import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAccessToken, PAYPAL_API_BASE } from "../_lib/paypal.js";
import { computeSalesTax } from "../_lib/salesTax.js";
import {
  computeShipping,
  shippingDestination,
  type ShippingClass,
} from "../../src/lib/shippingRates.js";

/**
 * Recomputes an order's destination shipping charge and sales tax
 * after the buyer selects a shipping address inside PayPal (the
 * buttons' onShippingChange callback posts here). The order's
 * purchase-unit amount is patched so the buyer sees the full total
 * before approving:
 * amount.value = item_total + shipping_total + tax_total, with all
 * parts in the breakdown. Shipping follows Scheme A
 * (src/lib/shippingRates.ts): United States free at $35 or more,
 * flat $4.95 under; international free at $75 or more, flat $9.99
 * under; paper only orders at letter rates, $1.95 US and $3.95
 * international. The items' shipping classes, which create-order
 * stored in custom_id, decide paper only. New York
 * tax is charged on items plus shipping, since New York taxes
 * delivery charges by the seller. Non-NY and non-US addresses patch
 * the tax back to 0.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const orderID: string | undefined = req.body?.orderID;
    const address = req.body?.shippingAddress ?? {};
    if (!orderID) {
      return res.status(400).json({ error: "orderID is required" });
    }

    const accessToken = await getAccessToken();

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderID}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!orderResponse.ok) {
      const errorBody = await orderResponse.text();
      console.error("PayPal get order failed:", errorBody);
      return res.status(502).json({ error: "Failed to load PayPal order" });
    }

    const order = (await orderResponse.json()) as {
      purchase_units?: Array<{
        amount?: {
          currency_code: string;
          value: string;
          breakdown?: { item_total?: { value: string } };
        };
        items?: Array<{ quantity: string; unit_amount: { value: string } }>;
        custom_id?: string;
      }>;
    };

    const unit = order.purchase_units?.[0];
    if (!unit?.amount) {
      return res.status(502).json({ error: "PayPal order has no purchase unit" });
    }

    const currency = unit.amount.currency_code || "USD";
    const itemTotal = unit.amount.breakdown?.item_total
      ? parseFloat(unit.amount.breakdown.item_total.value)
      : (unit.items ?? []).reduce(
          (sum, item) => sum + parseFloat(item.unit_amount.value) * parseInt(item.quantity, 10),
          0
        );

    const countryCode = address.country_code ?? address.countryCode;
    const shippingClasses: Array<{ shippingClass: ShippingClass }> = (
      unit.custom_id?.startsWith("ship:") ? unit.custom_id.slice(5).split(",") : []
    ).map((value) => ({ shippingClass: value === "parcel" ? "parcel" : "flat" }));
    const shippingTotal = computeShipping(
      shippingDestination(countryCode),
      itemTotal,
      shippingClasses
    );
    const taxTotal = computeSalesTax(itemTotal + shippingTotal, {
      countryCode,
      state: address.state ?? address.admin_area_1,
      postalCode: address.postal_code ?? address.postalCode,
    });
    const total = Math.round((itemTotal + shippingTotal + taxTotal) * 100) / 100;

    const patchResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderID}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify([
        {
          op: "replace",
          path: "/purchase_units/@reference_id=='default'/amount",
          value: {
            currency_code: currency,
            value: total.toFixed(2),
            breakdown: {
              item_total: { currency_code: currency, value: itemTotal.toFixed(2) },
              shipping_total: { currency_code: currency, value: shippingTotal.toFixed(2) },
              tax_total: { currency_code: currency, value: taxTotal.toFixed(2) },
            },
          },
        },
      ]),
    });

    if (!patchResponse.ok) {
      const errorBody = await patchResponse.text();
      console.error("PayPal patch order failed:", errorBody);
      return res.status(502).json({ error: "Failed to update PayPal order tax" });
    }

    return res.status(200).json({ shippingTotal, taxTotal, total });
  } catch (error) {
    console.error("update-order-tax error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
