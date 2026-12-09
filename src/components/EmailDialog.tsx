import { Fragment } from "react";
import { X } from "lucide-react";
import { INSTAGRAM_URL } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The email dialog popup: one shared component (her reusable-code rule).
 * The footer contact button opens it, and so does the About page's
 * "email me" link (her call, 2026-12-07: "same as the footer"). The
 * wording is the footer's settled emailPopupLines text in the current
 * language only; the address itself is never printed behind a mailto.
 */
const EmailDialog = ({ onClose }: { onClose: () => void }) => {
  const { t } = useLanguage();
  // The wording sits in three lines (her call, 2026-12-08). Inside a
  // line, the Instagram mention is the link to her account, so the
  // direct-message route the text offers is one tap away, and the email
  // address is a mailto link.
  const renderLine = (line: string) =>
    line.split("chunwang.me@gmail.com").map((chunk, ci) => (
      <Fragment key={ci}>
        {ci > 0 && (
          <a href="mailto:chunwang.me@gmail.com" className="underline underline-offset-2">
            chunwang.me@gmail.com
          </a>
        )}
        {chunk.split("Instagram").map((part, i) => (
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
      </Fragment>
    ));
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md border border-black/20 bg-white px-10 py-9 text-center text-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 text-black/50 transition-colors hover:text-black"
        >
          <X className="h-4 w-4" />
        </button>
        <img
          src="/apple-touch-icon.png"
          alt=""
          aria-hidden="true"
          className="mx-auto h-14 w-14"
        />
        <div className="mt-5 space-y-3">
          {t.footer.emailPopupLines.map((line, i) => (
            <p key={line} className={i === 0 ? "text-lg" : "text-base text-black/75"}>
              {renderLine(line)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailDialog;
