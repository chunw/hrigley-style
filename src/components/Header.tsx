import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, User, Menu, ShoppingBag, Search } from "lucide-react";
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
  // Language toggle labels follow the current mode (her call,
  // 2026-12-17; third label 2026-12-19): Chinese mode
  // EN / 中文 / 双语 Bilingual, bilingual mode
  // EN / Chinese / 双语 Bilingual, English mode
  // EN / Chinese / Bilingual. Shared by desktop and mobile.
  const zhToggleLabel = lang === "zh" ? "中文" : "Chinese";
  const biToggleLabel = lang === "en" ? "Bilingual" : "双语 Bilingual";

  return (
    <header className={`${headerIsLight ? "bg-background" : "bg-black"} ${isHomePage ? "home-header-adaptive" : ""}`}>
      <div className={isSlightlyUsefulObjectPage ? "px-4 sm:px-6 lg:px-16" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
        <div className="relative flex items-center justify-between pt-6 pb-6 h-28">
          <div className="absolute inset-y-0 right-0 hidden md:inline-flex items-center gap-8 text-sm fangsong-nav">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/about"
                  aria-label={t.index.ctaAbout}
                  className={`nav-slide-link transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`}
                >
                  {t.index.ctaAbout}
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t.index.ctaAbout}</TooltipContent>
            </Tooltip>

            {/* Removed link to /all-items per request */}

            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on Instagram"
                  className={`nav-slide-link transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`}
                >
                  {t.index.ctaInstagram}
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
                {zhToggleLabel}
              </button>
              <span aria-hidden="true" className={`fangsong-nav ${controlColor} opacity-40`}>/</span>
              <button
                type="button"
                onClick={() => setLang("bi")}
                aria-label="双语 Bilingual"
                aria-pressed={lang === "bi"}
                className={`fangsong-nav transition-opacity ${controlColor} ${lang === "bi" ? "underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
              >
                {biToggleLabel}
              </button>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/search"
                  aria-label={t.search.title}
                  className={`transition-colors text-sm px-2 py-1 hover:text-primary ${controlColor}`}
                >
                  <Search className={`h-4 w-4 ${controlColor}`} />
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t.search.title}</TooltipContent>
            </Tooltip>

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
            <Link
              to="/search"
              aria-label={t.search.title}
              className={`transition-colors p-2 hover:text-primary ${controlColor}`}
            >
              <Search className={`h-5 w-5 ${controlColor}`} />
            </Link>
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

              <DrawerContent className="menu-drawer">
                <DrawerHeader className="text-left">
                  <img src="/apple-touch-icon.png" alt="" aria-hidden="true" className="mb-2 ml-2 h-10 w-10" />
                  <DrawerTitle className="menu-item shop-title gloria-title text-lg font-bold leading-tight tracking-wide text-left pl-2">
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
                    className="menu-item d1 flex items-center gap-2 text-sm p-2 transition-colors text-foreground"
                  >
                    {theme === "light" ? (
                      <Moon className="h-4 w-4 text-foreground" />
                    ) : (
                      <Sun className="h-4 w-4 text-foreground" />
                    )}
                    {theme === "light" ? "Dark" : "Light"}
                  </button>

                  <DrawerClose asChild><Link to="/about" className="menu-item d2 nav-slide-link self-start text-sm p-2 text-foreground">{t.index.ctaAbout}</Link></DrawerClose>
<DrawerClose asChild>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="menu-item d3 nav-slide-link self-start text-sm p-2 text-foreground"
                  >
                    {t.index.ctaInstagram}
                  </a>
                  </DrawerClose>

                  <div className="menu-item d4 flex items-center gap-2 p-2 text-sm" role="group" aria-label="Language">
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
                      {zhToggleLabel}
                    </button>
                    <span aria-hidden="true" className="text-foreground opacity-40">/</span>
                    <button
                      type="button"
                      onClick={() => setLang("bi")}
                      aria-label="双语 Bilingual"
                      aria-pressed={lang === "bi"}
                      className={`transition-opacity text-foreground ${lang === "bi" ? "font-semibold underline underline-offset-4 decoration-2" : "opacity-60 hover:opacity-100"}`}
                    >
                      {biToggleLabel}
                    </button>
                  </div>
                </div>

                <DrawerFooter>
                  <DrawerClose asChild>
                    <button className="menu-item d5 w-full p-3 text-center">Close</button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>

          {/* Left - Logo */}
          <div className="flex-shrink-0">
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