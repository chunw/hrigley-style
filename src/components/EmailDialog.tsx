import { Fragment } from "react";
import { X } from "lucide-react";
import { INSTAGRAM_URL } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The email dialog popup: one shared component (her reusable-code rule).
 * The footer contact button opens it, and so does the About page's
 * "email me" link (her call, 2026-12-07: "same as the footer"). The
 * wording is the footer's settled emailPopup text in the current
 * language only; the address itself is never printed behind a mailto.
 */
const EmailDialog = ({ onClose }: { onClose: () => void }) => {
  const { t } = useLanguage();
  // The Instagram mention in the wording is the link to her account, so
  // the direct-message route the text offers is one tap away.
  const parts = t.footer.emailPopup.split("Instagram");
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
    >
      <div
        className="relative border border-white/40 bg-black px-8 py-6 text-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 text-white/60 transition-colors hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-base">
          {parts.map((part, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  Instagram
                </a>
              )}
              {part}
            </Fragment>
          ))}
        </p>
      </div>
    </div>
  );
};

export default EmailDialog;
