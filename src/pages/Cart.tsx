import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import ShippingArrivalList from "@/components/ShippingArrivalList";
import { pickLang } from "@/lib/bilingual";
import {
  computeShipping,
  US_FREE_SHIPPING_THRESHOLD,
  INTERNATIONAL_FREE_SHIPPING_THRESHOLD,
  type ShippingDestination,
} from "@/lib/shippingRates";
import EmptyCartMessage from "@/components/EmptyCartMessage";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MINIMUM_ORDER_AMOUNT = 0.5;
const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string | undefined;

const Cart = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { state, updateQuantity, removeItem, clearCart, destination, setDestination } = useCart();
  const { t, lang } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  // Region used to preview shipping (Scheme A, her approval
  // 2026-12-19), shared with the cart drawer through CartContext
  // and defaulting to the United States so totals include an
  // estimated charge right away. The final charge is recomputed
  // server-side from the PayPal shipping address at checkout.
  const shipping = computeShipping(destination, state.total, state.items);
  const freeThreshold =
    destination === "international"
      ? INTERNATIONAL_FREE_SHIPPING_THRESHOLD
      : US_FREE_SHIPPING_THRESHOLD;
  const orderTotal = state.total + shipping;

  const formatPrice = (price: number, currency: string) => {
    const symbol = currency === 'gbp' ? '£' : currency === 'eur' ? '€' : '$';
    return `${symbol}${price.toFixed(2)}`;
  };

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(id);
    } else {
      updateQuantity(id, newQuantity);
    }
  };

  const createOrder = async () => {
    // Fold the chosen option into the item name PayPal shows the buyer and
    // records on the order, e.g. "Residuals #1 (Framed original)".
    const items = state.items.map((item) => ({
      ...item,
      title: item.variant ? `${item.title || item.name} (${item.variant})` : item.title,
    }));
    const response = await fetch("/api/paypal/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, destination }),
    });

    if (!response.ok) {
      throw new Error("Failed to start PayPal checkout. Please try again.");
    }

    const order = await response.json();
    return order.id as string;
  };

  // Shipping is destination-based and the address only exists once
  // the buyer picks it inside PayPal, so the amount is patched
  // server-side whenever the shipping address changes; the buyer
  // then approves the final total. Tax and duties are included in
  // the price (her call, 2026-12-19), never added at checkout.
  // Types mirror the PayPal JS SDK callback shape.
  const patchShippingForAddress = async (
    orderID: string | undefined,
    shippingAddress: { countryCode?: string; country_code?: string } | undefined
  ) => {
    const response = await fetch("/api/paypal/update-order-tax", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderID, shippingAddress }),
    });
    if (!response.ok) {
      throw new Error("Failed to update shipping for the address entered.");
    }
  };

  const onShippingAddressChange = async (data: {
    orderID?: string;
    shippingAddress?: { city: string; state: string; countryCode: string; postalCode: string };
  }) => patchShippingForAddress(data.orderID, data.shippingAddress);

  // Guest card checkout does not reliably fire
  // onShippingAddressChange when the buyer switches country
  // inside PayPal (her test 2026-12-20: Uruguay still showed the
  // US total), so the legacy onShippingChange callback is wired
  // to the same server patch. Whichever callback PayPal sends,
  // the order amount is recomputed from the address country.
  const onShippingChange = async (
    data: {
      orderID?: string;
      shipping_address?: { city?: string; state?: string; country_code?: string; postal_code?: string };
    },
    actions: { resolve: () => Promise<void>; reject: () => Promise<void> }
  ) => {
    try {
      await patchShippingForAddress(data.orderID, data.shipping_address);
      return actions.resolve();
    } catch {
      return actions.reject();
    }
  };

  const onError = (error: unknown) => {
    console.error("PayPal checkout error:", error);
    toast({
      title: t.cart.checkoutErrorTitle,
      description: t.cart.checkoutErrorDescription,
      variant: "destructive",
    });
  };

  const onApprove = async (data: { orderID: string }) => {
    try {
      const response = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID: data.orderID }),
      });

      const capture = await response.json();

      if (!response.ok || capture.status !== "COMPLETED") {
        throw new Error("Capture did not complete");
      }

      clearCart();
      navigate(`/payment-success?order_id=${data.orderID}`);
    } catch (error) {
      onError(error);
    }
  };

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <main className="container mx-auto px-4 py-28 md:py-40">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="cart-title font-bold uppercase tracking-[0.1em] leading-[0.9] text-3xl md:text-4xl mb-10">{t.cart.title}</h1>
            <div className="space-y-10">
              <EmptyCartMessage />
              <button
                type="button"
                onClick={() => navigate("/")}
                className="shop-btn-primary"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="container mx-auto px-4 py-14 md:py-20">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-12 border-b border-border pb-6">
            <h1 className="cart-title font-bold uppercase tracking-[0.1em] leading-[0.9] text-3xl md:text-4xl">{t.cart.title}</h1>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="shop-btn-primary"
            >
              {t.cart.continueShopping}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              {state.items.map((item) => (
                <div key={item.id} className="border-b border-border first:border-t">
                  <div className="py-6">
                    <div className="flex items-center space-x-4">
                      {/* Product Image */}
                      <div className="w-24 h-24 bg-background overflow-hidden flex-shrink-0">
                        <img
                          src={item.image_url || "/placeholder.svg"}
                          alt={item.title || item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="product-title text-lg leading-snug truncate">
                          {item.title || item.name}
                        </h3>
                        {item.variant && (
                          <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{item.variant}</p>
                        )}
                        <p className="font-helvetica text-base tracking-wide tabular-nums mt-1">
                          {formatPrice(item.price, item.currency)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="h-8 w-8"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="font-helvetica text-base w-8 text-center tabular-nums">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="h-8 w-8"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Remove Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Subtotal for this item */}
                    <div className="mt-3 text-right">
                      <span className="font-helvetica text-sm text-muted-foreground">
                        <span className="uppercase tracking-[0.18em] text-[0.65rem]">{t.cart.subtotal}</span>{" "}
                        <span className="tracking-wide tabular-nums text-foreground">{formatPrice(item.price * item.quantity, item.currency)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-8 border-t border-border pt-6">
                  <h2 className="product-title text-2xl mb-6">{t.cart.orderSummary}</h2>

                  <div className="mb-8 [&>*]:border-b [&>*]:border-border [&>*]:py-3.5">
                    <div className="flex justify-between items-baseline font-helvetica text-sm">
                      <span className="uppercase tracking-[0.15em] text-muted-foreground">{t.cart.items} ({state.itemCount}):</span>
                      <span className="tracking-wide tabular-nums">${state.total.toFixed(2)}</span>
                    </div>
                    <div className="font-helvetica text-sm">
                      <div className="flex justify-between items-baseline gap-4">
                        <span className="uppercase tracking-[0.15em] text-muted-foreground">{t.cart.shipping}</span>
                        <span className="tracking-wide text-right tabular-nums">
                          {shipping === 0
                            ? t.cart.shippingFree
                            : `$${shipping.toFixed(2)}`}
                        </span>
                      </div>
                      <p className="mt-3 text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {pickLang(lang, "寄往（估算，结账时按地址确认）", "Ship to (estimate, confirmed by your address at checkout)")}
                      </p>
                      <div className="mt-1.5 flex gap-2" role="group" aria-label={pickLang(lang, "寄往", "Ship to")}>
                        {(
                          [
                            ["us", "美国境内", "United States"],
                            ["international", "美国以外", "Outside the US"],
                          ] as Array<[ShippingDestination, string, string]>
                        ).map(([value, zh, en]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setDestination(value)}
                            aria-pressed={destination === value}
                            className={`border px-3 py-1.5 text-xs tracking-wide transition-colors ${
                              destination === value
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-muted-foreground hover:border-primary"
                            }`}
                          >
                            {pickLang(lang, zh, en)}
                          </button>
                        ))}
                      </div>
                      {shipping > 0 && (
                        <p className="mt-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                          {pickLang(
                            lang,
                            `再加 $${(freeThreshold - state.total).toFixed(2)} 包邮。`,
                            `Add $${(freeThreshold - state.total).toFixed(2)} more for free shipping.`
                          )}
                        </p>
                      )}
                      {destination === "international" && (
                        <p className="mt-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                          {pickLang(
                            lang,
                            "关税已含。",
                            "Duties included."
                          )}
                        </p>
                      )}
                      <ShippingArrivalList total={state.total} items={state.items} destination={destination} />
                    </div>
                    <div className="flex justify-between items-baseline gap-4 font-helvetica text-sm">
                      <span className="uppercase tracking-[0.15em] text-muted-foreground">{t.cart.tax}</span>
                      <span className="tracking-wide text-right tabular-nums">{t.cart.taxAtCheckout}</span>
                    </div>
                    <div className="border-t border-border pt-3">
                      <div className="flex justify-between items-baseline font-helvetica text-lg">
                        <span className="uppercase tracking-[0.12em] font-medium">{t.cart.total}</span>
                        <span className="tracking-wide font-medium tabular-nums">${orderTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {state.total < MINIMUM_ORDER_AMOUNT ? (
                      <p className="text-sm text-muted-foreground text-center font-helvetica">
                        {t.cart.minimumPrefix}{formatPrice(MINIMUM_ORDER_AMOUNT, "usd")}{t.cart.minimumSuffix}
                      </p>
                    ) : !PAYPAL_CLIENT_ID ? (
                      <p className="text-sm text-destructive text-center font-helvetica">
                        {t.cart.paypalNotConfigured}
                      </p>
                    ) : (
                      <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: "USD" }}>
                        <PayPalButtons
                          style={{ layout: "vertical", label: "pay" }}
                          forceReRender={[destination, orderTotal]}
                          createOrder={createOrder}
                          onShippingAddressChange={onShippingAddressChange}
                          onShippingChange={onShippingChange}
                          onApprove={onApprove}
                          onError={onError}
                        />
                      </PayPalScriptProvider>
                    )}

                    <Button
                      onClick={clearCart}
                      variant="ghost"
                      className="w-full text-sm"
                    >
                      {t.cart.clearCart}
                    </Button>
                  </div>
                </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;