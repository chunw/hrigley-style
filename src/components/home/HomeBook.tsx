import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { BOOK, bookProduct } from "@/lib/bookData";

/**
 * The art book, given its own band between the series tiles and the shop grid:
 * it is the one product that collects all four painting series, so it is the
 * natural second stop after a visitor has picked a series. Every string here is
 * read from the existing product record, nothing is restated.
 */
const HomeBook = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const book = bookProduct();
  if (!book) return null;

  const title = zh ? book.title_zh : book.title;
  const description = zh ? book.description_zh : book.description;
  const specs = zh ? book.dimensions_zh : book.dimensions;
  const price = `$${book.price.toFixed(2)}`;

  return (
    <section className="home-section border-t border-border">
      <div className="home-container home-book">
        <div className="home-book-media">
          <img src={book.image_url} alt={book.alt_text ?? ""} loading="lazy" />
        </div>

        <div className="home-book-copy">
          <p className="home-eyebrow">{t.home.bookEyebrow}</p>
          {title && <h2 className="home-section-title">{title}</h2>}
          {description && <p className="home-section-intro">{description}</p>}
          {specs && <p className="home-book-specs">{specs}</p>}
          <p className="home-book-price">{price}</p>

          <div className="home-hero-actions">
            <Link to="/catalogs/book" className="home-btn home-btn-primary">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t.home.bookRead}
            </Link>
            <Link to={`/product/${BOOK.productId}`} className="home-btn home-btn-ghost">
              {t.home.bookBuy}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeBook;
