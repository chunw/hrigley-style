import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import EmptyCartMessage from "@/components/EmptyCartMessage";
import ShippingArrivalList from "@/components/ShippingArrivalList";
import { pickLang } from "@/lib/bilingual";
import {
  computeShipping,
  type ShippingDestination,
} from "@/lib/shippingRates";

/**
 * The cart side drawer, built on the site's existing Sheet (side panel)
 * primitives. It opens from CartContext when an item is added on desktop
 * (see CartProvider.addItem); on mobile it never auto-opens and the header
 * count is the only feedback. The full cart page (/cart) stays the place
 * to check out — this is a review-and-continue panel.
 */
const CartDrawer = () => {
  const { state, updateQuantity, removeItem, cartOpen, closeCart, destination, setDestination } = useCart();
  const shipping = state.items.length
    ? computeShipping(destination, state.total, state.items)
    : 0;
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // The drawer has no inner scroll region: it grows with its contents
  // and the page scrolls. It is anchored at the scroll position where
  // it opened so it starts in view, then extends below the fold.
  const [drawerTop, setDrawerTop] = useState(0);
  useEffect(() => {
    if (cartOpen) setDrawerTop(window.scrollY);
  }, [cartOpen]);

  // Any navigation (the View Cart button, a link clicked behind the
  // overlay, back/forward) closes the drawer.
  useEffect(() => {
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const formatPrice = (price: number, currency: string) => {
    const symbol = currency === "gbp" ? "£" : currency === "eur" ? "€" : "$";
    return `${symbol}${price.toFixed(2)}`;
  };

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(id);
    } else {
      updateQuantity(id, newQuantity);
    }
  };

  return (
    <Sheet open={cartOpen} modal={false} onOpenChange={(open) => { if (!open) closeCart(); }}>
      {cartOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/80"
          onClick={closeCart}
        />
      )}
      <SheetContent
        side="right"
        className="absolute inset-y-auto right-0 flex h-auto min-h-dvh w-full flex-col sm:max-w-md"
        style={{ top: drawerTop }}
      >
        <SheetHeader>
          <SheetTitle className="cart-title flex items-center gap-3 font-bold uppercase tracking-[0.1em]">
            <img src="/apple-touch-icon.png" alt="" aria-hidden="true" className="h-9 w-9" />
            {t.cart.title}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-4 pb-4">
          {state.items.length === 0 ? (
            <div className="flex h-full items-center justify-center py-8">
              <EmptyCartMessage />
            </div>
          ) : (
            state.items.map((item) => (
            <div key={item.id} className="flex items-center space-x-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded bg-background">
                <img
                  src={item.image_url || "/placeholder.svg"}
                  alt={item.title || item.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="product-title truncate text-sm leading-snug">
                  {item.title || item.name}
                </h3>
                {item.variant && (
                  <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                    {item.variant}
                  </p>
                )}
                <p className="font-helvetica text-sm tracking-wide text-primary">
                  {formatPrice(item.price, item.currency)}
                </p>
              </div>
              <div className="flex items-center space-x-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                  className="h-7 w-7"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-6 text-center font-helvetica text-sm">{item.quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                  className="h-7 w-7"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                className="h-7 w-7 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            ))
          )}
        </div>

        <div className="mt-auto space-y-3 border-t border-border pt-4">
          <div className="flex items-baseline justify-between font-helvetica text-sm">
            <span className="uppercase tracking-[0.15em] text-muted-foreground">
              {t.cart.items} ({state.itemCount}):
            </span>
            <span className="tracking-wide">${state.total.toFixed(2)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4 font-helvetica text-sm">
            <span className="uppercase tracking-[0.15em] text-muted-foreground">{t.cart.shipping}</span>
            <span className="tracking-wide text-right tabular-nums">
              {shipping === 0 ? t.cart.shippingFree : `$${shipping.toFixed(2)}`}
            </span>
          </div>
          <p className="font-helvetica text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
            {pickLang(lang, "寄往（估算，结账时按地址确认）", "Ship to (estimate, confirmed by your address at checkout)")}
          </p>
          <div className="-mt-1.5 flex gap-2" role="group" aria-label={pickLang(lang, "寄往", "Ship to")}>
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
          <ShippingArrivalList total={state.total} items={state.items} destination={destination} />
          <div className="flex items-baseline justify-between border-t border-border pt-3 font-helvetica text-base">
            <span className="font-medium uppercase tracking-[0.12em]">{t.cart.total}</span>
            <span className="font-medium tracking-wide tabular-nums">${(state.total + shipping).toFixed(2)}</span>
          </div>
          <Button
            className="w-full rounded-none"
            onClick={() => {
              closeCart();
              navigate("/cart");
            }}
          >
            {t.cart.viewCart}
          </Button>
          <Button variant="ghost" className="w-full text-sm" onClick={closeCart}>
            {t.cart.continueShopping}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
