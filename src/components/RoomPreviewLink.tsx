import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { roomPreviewRecords } from "@/room/catalogAdapter";

/**
 * "Preview prints on a wall" deep link for detail pages (her call,
 * 2026-12-04): lands on the Room Preview with this print or packet
 * already hung, via the ?print= preselection the room page reads.
 * Renders nothing when the work has no record in the room catalog,
 * so originals and other non-print products never show it. Works
 * that hang in the room only as a packet's pieces (the Notes from
 * the Road singles) pass their packet as fallbackId. The wording is
 * the shop's existing one: the homepage teaser's English line and
 * the room page's own Chinese title.
 */
export const RoomPreviewLink = ({
  recordId,
  fallbackId,
  className,
}: {
  recordId: string;
  fallbackId?: string;
  className?: string;
}) => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const target = roomPreviewRecords.some((r) => r.id === recordId)
    ? recordId
    : fallbackId && roomPreviewRecords.some((r) => r.id === fallbackId)
      ? fallbackId
      : undefined;
  if (!target) return null;
  return (
    <p className={className}>
      <Link
        to={`/room-preview?print=${encodeURIComponent(target)}`}
        className="text-foreground font-semibold"
      >
        {pickLang(lang, "墙上预览版画", "Preview prints on a wall")}
      </Link>
    </p>
  );
};
