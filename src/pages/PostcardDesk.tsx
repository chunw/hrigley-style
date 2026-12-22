import { useEffect, useMemo, useRef, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { pickLang } from "@/lib/bilingual";
import {
  postcardChoices,
  postcardSeries,
  POSTCARD_DESK_ENDPOINT,
  POSTCARD_DESK_TOKEN,
  type PostcardChoice,
} from "@/lib/postcardDesk";

// Lightweight postcard desk (her call, 2026-12-20): no accounts, no
// status page, no payment. The visitor picks any postcard in the shop,
// leaves a mailing address, and the request goes to a Google Apps
// Script web app that records it and emails her. The endpoint and
// token live in lib/postcardDesk.ts. The selectable set derives from
// the shop data layer there, so new postcards appear here on their own.
// Chinese copy is a draft translation pending her review.

const ARTIST_EMAIL = "chunwang.me@gmail.com";
const PINK = "#f47bbc";

type SubmitState = "idle" | "sending" | "sent" | "error";

// Grid images show whole, never cropped, at roughly equal area: a
// landscape 3:2 card fills the column width, and every other ratio
// gets the width that gives it the same area (two thirds of the
// column width squared). Portrait cards come out narrower and
// taller instead of dwarfing the landscape ones. The fixed stage
// height keeps captions aligned across a row.
const PostcardGridImage = ({ src, alt }: { src: string; alt: string }) => {
  const [widthPct, setWidthPct] = useState<number | null>(null);
  const measure = (img: HTMLImageElement | null) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    setWidthPct(Math.min(100, Math.sqrt((2 / 3) * ratio) * 100));
  };
  return (
    <span className="flex aspect-[12/13] items-center justify-center">
      <img
        ref={(img) => {
          if (img?.complete) measure(img);
        }}
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={(e) => measure(e.currentTarget)}
        style={{ width: widthPct === null ? undefined : `${widthPct}%` }}
        className={`h-auto max-h-full transition-opacity group-hover:opacity-85 ${
          widthPct === null ? "w-2/3 opacity-0" : ""
        }`}
      />
    </span>
  );
};

const PostcardDesk = () => {
  const { lang } = useLanguage();
  const { forceDark } = useTheme();
  const [series, setSeries] = useState<string | null>(null);
  const [selected, setSelected] = useState<PostcardChoice | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const formTopRef = useRef<HTMLDivElement>(null);

  // The desk is a black page in both themes, like the eval build she
  // approved the look of.
  useEffect(() => {
    forceDark(true);
    return () => forceDark(false);
  }, [forceDark]);

  usePageMeta({
    title: "Postcard Desk - Chun Wang Studio Shop",
    description:
      "Pick a postcard from the shop, leave a mailing address, and Chun Wang will write it by hand and mail it to you. No payment.",
    path: "/postcard-desk",
  });

  const visible = useMemo(
    () => (series ? postcardChoices.filter((c) => c.seriesEn === series) : postcardChoices),
    [series],
  );

  const title = (c: PostcardChoice) => pickLang(lang, c.titleZh, c.titleEn);
  const seriesName = (en: string, zh: string) => pickLang(lang, zh, en);

  const choose = (c: PostcardChoice) => {
    setSelected(c);
    setSubmitState("idle");
    requestAnimationFrame(() => formTopRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected || submitState === "sending") return;
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    setSubmitState("sending");
    try {
      // Placeholder endpoint: the script is not deployed yet, so show
      // the error state with the mailto fallback instead of fetching.
      if (!POSTCARD_DESK_ENDPOINT.startsWith("https://")) {
        throw new Error("postcard desk endpoint is not configured yet");
      }
      const postcard = selected.titleZh
        ? `${selected.titleEn} (${selected.titleZh})`
        : selected.titleEn;
      // text/plain keeps this a simple request, so the browser sends
      // no CORS preflight, which Apps Script web apps cannot answer.
      // The body is still JSON and the script parses it as JSON.
      const res = await fetch(POSTCARD_DESK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          token: POSTCARD_DESK_TOKEN,
          honeypot: field("_honeypot"),
          postcard,
          recipientName: field("recipient_name"),
          streetAddress: field("street_address"),
          apartment: field("apartment"),
          city: field("city"),
          stateOrRegion: field("state_region"),
          postalCode: field("postal_code"),
          country: field("country"),
          visitorEmail: field("email"),
          note: field("note"),
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || body?.ok !== true) {
        throw new Error("postcard desk endpoint rejected the request");
      }
      setSubmitState("sent");
    } catch {
      setSubmitState("error");
    }
  };

  const inputClass =
    "w-full border-0 border-b border-white/40 bg-transparent px-0 py-3 text-[16px] text-white outline-none transition-colors placeholder:text-white/35 focus:border-[#f47bbc]";
  const labelClass = "block text-[11px] font-bold uppercase tracking-[0.18em] text-white/70";

  const textField = (
    name: string,
    zh: string,
    en: string,
    opts: { required?: boolean; type?: string; autoComplete?: string } = {},
  ) => (
    <div>
      <label htmlFor={`pd-${name}`} className={labelClass}>
        {pickLang(lang, zh, en)}
      </label>
      <input
        id={`pd-${name}`}
        name={name}
        type={opts.type ?? "text"}
        required={opts.required}
        autoComplete={opts.autoComplete}
        className={inputClass}
      />
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <Header />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 pb-24 pt-10 sm:px-10 md:pt-14">
        {/* Stacked lockup from the eval build, last line pink. */}
        <div className="gloria-title text-[22px] leading-[1.15]">
          <div>CHUN WANG</div>
          <div>STUDIO</div>
          <div style={{ color: PINK }}>{pickLang(lang, "明信片寄送", "POSTCARD DESK")}</div>
        </div>

        <p className="mt-14 text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">
          CHUNWANGSHOP.COM {pickLang(lang, "明信片寄送", "THE POSTCARD DESK")}
        </p>
        {lang !== "en" && (
          <h1 className="gloria-title mt-5 text-[42px] leading-[1.15] sm:text-[64px]">
            选一张明信片。
            <br />
            我来写，
            <br />
            <span style={{ color: PINK }}>寄给你。</span>
          </h1>
        )}
        {lang !== "zh" && (
          <h1
            className={`gloria-title text-[42px] leading-[1.15] sm:text-[64px] ${lang === "bi" ? "mt-8" : "mt-5"}`}
          >
            Pick a card.
            <br />
            I'll write it and
            <br />
            <span style={{ color: PINK }}>mail it to you.</span>
          </h1>
        )}
        <p className="mt-7 max-w-[560px] text-[16px] leading-[1.65] text-white/75">
          {pickLang(
            lang,
            "商店里的明信片都在这里。选一张，告诉我寄到哪里，我亲手写好，投进邮筒。不收费。",
            "Every postcard in the shop is here. Choose one, tell me where it should go, and I'll write it by hand and drop it in the mail. No payment.",
          )}
        </p>

        <div ref={formTopRef} className="scroll-mt-24" />

        {selected && submitState !== "sent" && (
          <section className="mt-16 grid gap-10 border-t border-white/15 pt-12 md:grid-cols-2 md:gap-16">
            <div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-[13px] uppercase tracking-[0.14em] text-white/70 underline-offset-4 hover:text-white hover:underline"
              >
                {pickLang(lang, "全部明信片", "All postcards")}
              </button>
              <img
                src={selected.image}
                alt={title(selected)}
                className="mt-6 aspect-[3/2] w-full bg-neutral-900 object-cover"
              />
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
                {seriesName(selected.seriesEn, selected.seriesZh)}
              </p>
              <p className="gloria-title mt-2 text-[26px] leading-[1.25]">{title(selected)}</p>
              <p className="mt-3 text-[13px] text-white/55">
                {pickLang(lang, "明信片正面，10 × 15 厘米。", "Postcard front, 10 × 15 cm.")}
              </p>
            </div>

            <form onSubmit={onSubmit} className="flex flex-col gap-7">
              <h2 className="gloria-title text-[32px] leading-[1.2]">
                {pickLang(lang, "寄到哪里？", "Where should it go?")}
              </h2>
              {textField("recipient_name", "收件人姓名", "Recipient name", {
                required: true,
                autoComplete: "name",
              })}
              {textField("street_address", "街道地址", "Street address", {
                required: true,
                autoComplete: "street-address",
              })}
              {textField("apartment", "公寓、套房、单元（选填）", "Apartment, suite, unit (optional)")}
              <div className="grid gap-7 sm:grid-cols-2">
                {textField("city", "城市", "City", { required: true, autoComplete: "address-level2" })}
                {textField("state_region", "州或地区（选填）", "State or region (optional)")}
                {textField("postal_code", "邮政编码（选填）", "Postal code (optional)", {
                  autoComplete: "postal-code",
                })}
                {textField("country", "国家", "Country", { required: true, autoComplete: "country-name" })}
              </div>
              {textField("email", "你的邮箱，我好回信", "Your email, so I can reply", {
                required: true,
                type: "email",
                autoComplete: "email",
              })}
              <div>
                <label htmlFor="pd-note" className={labelClass}>
                  {pickLang(
                    lang,
                    "关于这次寄送的其他备注（选填）",
                    "Additional notes about this request (optional)",
                  )}
                </label>
                <textarea
                  id="pd-note"
                  name="note"
                  rows={3}
                  placeholder={pickLang(
                    lang,
                    "还有什么要告诉我的，写这里。",
                    "Anything else I should know about this request.",
                  )}
                  className={`${inputClass} resize-none`}
                />
              </div>
              {/* Honeypot: real visitors never see or fill this. */}
              <input
                type="text"
                name="_honeypot"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <button
                type="submit"
                disabled={submitState === "sending"}
                className="mt-2 w-full py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-black transition-opacity hover:opacity-85 disabled:opacity-50"
                style={{ backgroundColor: PINK }}
              >
                {submitState === "sending"
                  ? pickLang(lang, "发送中", "Sending")
                  : pickLang(lang, "提交请求", "Send request")}
              </button>
              {submitState === "error" && (
                <p className="text-[14px] leading-[1.6] text-white/80">
                  {pickLang(
                    lang,
                    "没发出去。再试一次，或者直接给我发邮件。",
                    "That did not go through. Try again, or email me directly.",
                  )}{" "}
                  <a
                    href={`mailto:${ARTIST_EMAIL}?subject=${encodeURIComponent(
                      `Postcard request: ${selected.titleEn}`,
                    )}`}
                    className="underline underline-offset-4"
                    style={{ color: PINK }}
                  >
                    {ARTIST_EMAIL}
                  </a>
                </p>
              )}
            </form>
          </section>
        )}

        {selected && submitState === "sent" && (
          <section className="mt-16 border-t border-white/15 pt-12">
            <h2 className="gloria-title text-[36px] leading-[1.25]">
              {pickLang(lang, "收到啦。", "Got it.")}
            </h2>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[1.65] text-white/75">
              {pickLang(
                lang,
                `我会把《${selected.titleZh ?? selected.titleEn}》写好寄出，留意你的邮箱。`,
                `I'll write your ${selected.titleEn} card and mail it. Watch your mailbox.`,
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setSubmitState("idle");
              }}
              className="mt-8 border border-white/40 px-6 py-3 text-[12px] font-bold uppercase tracking-[0.22em] transition-colors hover:border-white"
            >
              {pickLang(lang, "再选一张", "Pick another card")}
            </button>
          </section>
        )}

        {/* Series filter, derived from the selectable set. */}
        <div className="mt-20 flex flex-wrap items-center gap-x-2 gap-y-2">
          <button
            type="button"
            onClick={() => setSeries(null)}
            className={`px-4 py-2.5 text-[14px] transition-colors ${
              series === null ? "font-bold text-black" : "text-white/75 hover:text-white"
            }`}
            style={series === null ? { backgroundColor: PINK } : undefined}
          >
            {pickLang(lang, `全部 (${postcardChoices.length})`, `All works (${postcardChoices.length})`)}
          </button>
          {postcardSeries.map((s) => (
            <button
              key={s.en}
              type="button"
              onClick={() => setSeries(s.en)}
              className={`px-4 py-2.5 text-[14px] transition-colors ${
                series === s.en ? "font-bold text-black" : "text-white/75 hover:text-white"
              }`}
              style={series === s.en ? { backgroundColor: PINK } : undefined}
            >
              {seriesName(s.en, s.zh)} ({s.count})
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-2 items-start gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8">
          {visible.map((c) => (
            <button key={c.id} type="button" onClick={() => choose(c)} className="group text-left">
              <PostcardGridImage src={c.image} alt={title(c)} />
              <span className="mt-4 block text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
                {seriesName(c.seriesEn, c.seriesZh)}
              </span>
              <span className="gloria-title mt-1.5 block text-[19px] leading-[1.3]">{title(c)}</span>
            </button>
          ))}
        </div>

        <div className="mt-24 border-t border-white/15 pt-10">
          <p className="max-w-[480px] text-[20px] font-bold italic leading-[1.35]">
            {pickLang(
              lang,
              "每张卡都是我亲手写好，从工作室寄出的。",
              "Every card is written by hand and mailed from the studio.",
            )}
          </p>
          <p className="mt-3 text-[14px] text-white/60">
            {pickLang(lang, "不收费，没有订阅邮件。", "No payment, no newsletters.")}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PostcardDesk;
