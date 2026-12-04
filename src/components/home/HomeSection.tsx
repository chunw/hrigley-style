import type { ReactNode } from "react";

interface HomeSectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /** Optional link or button rendered opposite the heading on desktop. */
  action?: ReactNode;
  /** Hairline rule above the section, used to separate consecutive bands. */
  bordered?: boolean;
  children: ReactNode;
}

/**
 * One band of the homepage. Every band goes through this shell so the page
 * keeps a single container width, gutter and vertical rhythm, and so the
 * eyebrow / title / intro stack is typeset identically in both languages.
 */
const HomeSection = ({ id, eyebrow, title, intro, action, bordered = false, children }: HomeSectionProps) => (
  <section id={id} className={`home-section reveal-up ${bordered ? "border-t border-border" : ""}`}>
    <div className="home-container">
      <div className="home-section-head">
        <div className="min-w-0">
          <p className="home-eyebrow">{eyebrow}</p>
          <h2 className="home-section-title">{title}</h2>
          {intro && <p className="home-section-intro">{intro}</p>}
        </div>
        {action && <div className="home-section-action">{action}</div>}
      </div>
      {children}
    </div>
  </section>
);

export default HomeSection;
