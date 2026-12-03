import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, User, Menu, ShoppingBag, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useCart } from "@/contexts/CartContext";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { INSTAGRAM_URL } from "@/lib/constants";
import slightlyUsefulLogo from "@/assets/slightly_useful_mid_byline.png";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, setLang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { state: cartState } = useCart();
  const isHomePage = location.pathname === "/";
  const isSlightlyUsefulObjectPage = location.pathname === "/slightlyusefulobject";
  const useGloriaTitle = /^\/(product|watercolors|remains|21spirit|photography)\/[^/]+\/?$/.test(location.pathname)
    || location.pathname === "/catalogs"
    || location.pathname === "/about"
    || location.pathname === "/slightlyusefulobject";

  // Determine whether header should render in light mode.
  // On product/detail and related pages we prefer a light header so it observes
  // the page's light background even if the global theme is dark. The Slightly
  // Useful Object page instead follows the site-wide toggle like the homepage does,
  // since its background now tracks the same toggle.
  const headerIsLight = isSlightlyUsefulObjectPage ? theme === "light" : (theme === "light" || useGloriaTitle);
  const controlColor = headerIsLight ? "text-foreground" : "text-white";

  // The homepage groups everything under three destinations (shop / catalogs /
  // about), so the header carries the same three everywhere. "Shop" is the
  // homepage's #products anchor: a plain in-page jump when already home, a deep
  // link otherwise (Index scrolls to the grid on arrival).
  const shopHref = isHomePage ? "#products" : "/#products";
  const navLinkClass = `transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`;

  return (
    <header className={`${headerIsLight ? "bg-background" : "bg-black"} ${isHomePage ? "home-header-adaptive" : ""}`}>
      <div className={isSlightlyUsefulObjectPage ? "px-4 sm:px-6 lg:px-16" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
        <div className={`relative flex items-center justify-between pt-6 pb-6 ${isSlightlyUsefulObjectPage ? "h-40" : "h-28"}`}>
          <div className="absolute inset-y-0 right-0 hidden md:inline-flex items-center gap-5 lg:gap-8 text-sm fangsong-nav">
            <Tooltip>
              <TooltipTrigger asChild>
                <a href={shopHref} aria-label={t.footer.navShop} className={navLinkClass}>
                  {t.footer.navShop}
                </a>
              </TooltipTrigger>
              <TooltipContent>{t.footer.navShop}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="/catalogs" aria-label={t.footer.navCatalogs} className={navLinkClass}>
                  {t.footer.navCatalogs}
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t.footer.navCatalogs}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="/about" aria-label={t.index.ctaAbout} className={navLinkClass}>
                  {t.index.ctaAbout}
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t.index.ctaAbout}</TooltipContent>
            </Tooltip>

            {/* Removed link to /all-items per request */}

            <Tooltip>
              <TooltipTrigger asChild>
                {/* Three nav labels plus the full Instagram wording would run
                    into the wordmark at md; the icon stands in until lg. */}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.index.ctaInstagram}
                  className={`inline-flex items-center ${navLinkClass}`}
                >
                  <Instagram className={`h-4 w-4 lg:hidden ${controlColor}`} aria-hidden="true" />
                  <span className="hidden lg:inline">{t.index.ctaInstagram}</span>
                </a>
              </TooltipTrigger>
              <TooltipContent>{t.index.ctaInstagram}</TooltipContent>
            </Tooltip>

            <div className="inline-flex items-center gap-1.5" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-label="Switch to English"
                aria-pressed={lang === "en"}
                className={`fangsong-nav transition-opacity ${controlColor} ${lang === "en" ? "underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
              >
                EN
              </button>
              <span aria-hidden="true" className={`fangsong-nav ${controlColor} opacity-40`}>/</span>
              <button
                type="button"
                onClick={() => setLang("zh")}
                aria-label="切换到中文"
                aria-pressed={lang === "zh"}
                className={`fangsong-nav transition-opacity ${controlColor} ${lang === "zh" ? "underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
              >
                中文
              </button>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle dark/light mode"
                  className={`transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`}
                >
                  {theme === "light" ? (
                    <Moon className={`h-4 w-4 ${controlColor}`} />
                  ) : (
                    <Sun className={`h-4 w-4 ${controlColor}`} />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {theme === "light" ? "switch to dark mode" : "switch to light mode"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/cart"
                  aria-label="View cart"
                  className={`relative transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`}
                >
                  <ShoppingBag className={`h-4 w-4 ${controlColor}`} />
                  {cartState.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
                      {cartState.itemCount}
                    </span>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent>Cart ({cartState.itemCount})</TooltipContent>
            </Tooltip>
          </div>

          {/* Mobile - show compact drawer trigger */}
          <div className="absolute inset-y-0 right-0 flex items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark/light mode"
              className={`transition-colors p-2 hover:text-primary ${controlColor}`}
            >
              {theme === "light" ? (
                <Moon className={`h-5 w-5 ${controlColor}`} />
              ) : (
                <Sun className={`h-5 w-5 ${controlColor}`} />
              )}
            </button>
            <Link
              to="/cart"
              aria-label="View cart"
              className={`relative transition-colors p-2 hover:text-primary ${controlColor}`}
            >
              <ShoppingBag className={`h-5 w-5 ${controlColor}`} />
              {cartState.itemCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
                  {cartState.itemCount}
                </span>
              )}
            </Link>
            <Drawer modal={false}>
              <DrawerTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className={`transition-colors p-2 hover:text-primary ${controlColor}`}
                >
                  <Menu className={`h-6 w-6 ${controlColor}`} />
                </button>
              </DrawerTrigger>

              <DrawerContent>
                <DrawerHeader className="text-left">
                  <DrawerTitle className="shop-title gloria-title text-lg font-bold leading-tight tracking-wide text-left pl-2">
                    <DrawerClose asChild>
                    <Link to="/" className="block cursor-pointer">
                      {t.shopTitle.line1}
                      <br />
                      {t.shopTitle.line2}
                      <br />
                      <span className="text-primary">{t.shopTitle.line3}</span>
                    </Link>
                    </DrawerClose>
                  </DrawerTitle>
                </DrawerHeader>

                <div className="flex flex-col gap-4 p-4">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle dark/light mode"
                    className="flex items-center gap-2 text-sm p-2 transition-colors text-foreground"
                  >
                    {theme === "light" ? (
                      <Moon className="h-4 w-4 text-foreground" />
                    ) : (
                      <Sun className="h-4 w-4 text-foreground" />
                    )}
                    {theme === "light" ? "Dark" : "Light"}
                  </button>

                  <DrawerClose asChild><a href={shopHref} className="text-sm p-2 text-foreground">{t.footer.navShop}</a></DrawerClose>
                  <DrawerClose asChild><Link to="/catalogs" className="text-sm p-2 text-foreground">{t.footer.navCatalogs}</Link></DrawerClose>
                  <DrawerClose asChild><Link to="/about" className="text-sm p-2 text-foreground">{t.index.ctaAbout}</Link></DrawerClose>
<DrawerClose asChild>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm p-2 text-foreground"
                  >
                    {t.index.ctaInstagram}
                  </a>
                  </DrawerClose>

                  <div className="flex items-center gap-2 p-2 text-sm" role="group" aria-label="Language">
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      aria-label="Switch to English"
                      aria-pressed={lang === "en"}
                      className={`transition-opacity text-foreground ${lang === "en" ? "font-semibold underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
                    >
                      EN
                    </button>
                    <span aria-hidden="true" className="text-foreground opacity-40">/</span>
                    <button
                      type="button"
                      onClick={() => setLang("zh")}
                      aria-label="切换到中文"
                      aria-pressed={lang === "zh"}
                      className={`transition-opacity text-foreground ${lang === "zh" ? "font-semibold underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
                    >
                      中文
                    </button>
                  </div>
                </div>

                <DrawerFooter>
                  <DrawerClose asChild>
                    <button className="w-full p-3 text-center">Close</button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>

          {/* Left - Logo */}
          <div className="flex-shrink-0">
            {isSlightlyUsefulObjectPage ? (
              <Link to="/" className="block cursor-pointer group">
                <img
                  src={slightlyUsefulLogo}
                  alt="Slightly Useful Object"
                  className="h-36 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6"
                />
              </Link>
            ) : (
              (
                <div className="shop-title gloria-title text-2xl leading-none transition-colors header-shop-scale">
                  <Link to="/" className="header-brand-link block cursor-pointer">
                    {t.shopTitle.line1}
                    <br />
                    {t.shopTitle.line2}
                  </Link>
                  <Link to="/" className="block text-primary cursor-pointer">
                    {t.shopTitle.line3}
                  </Link>
                </div>
              )
            )}
          </div>

          <div className="flex-1" />

          {/* Right - Actions */}
          {/* <div className="flex items-center space-x-4">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button 
                variant="outline"
                size="sm"
                className="handwritten text-sm"
              >
                CONNECT
              </Button>
            </a>
          </div> */}

        </div>
      </div>
    </header>
  );
};

export default Header;