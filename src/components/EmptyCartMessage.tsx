import { useLanguage } from "@/contexts/LanguageContext";
import emptyCartImage from "@/assets/empty-cart-pink-handle-bright-20261206.webp";

/**
 * The empty-cart block: the shopping-cart illustration above the standing
 * empty-cart line. Shared by the /cart page empty state and the cart
 * drawer when its last item is removed, so the two never drift apart.
 * The copy is her fixed wording in both languages; do not reword.
 */
const EmptyCartMessage = () => {
  const { lang } = useLanguage();

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <img
        src={emptyCartImage}
        alt=""
        draggable={false}
        className="h-auto w-44 select-none md:w-52"
      />
      <p className="font-helvetica text-lg text-foreground">
        {lang === "zh"
          ? "你的购物车是空的，不过工作室是满的 👀"
          : "Your cart is empty, but the studio is full 👀"}
      </p>
    </div>
  );
};

export default EmptyCartMessage;
