/**
 * Christmas season switch. Everything festive on the site (snow in the hero,
 * the garland under the header, the hat on the logo, the holiday offer and the
 * holiday hours) is shown only while `isXmas()` is true, so nothing has to be
 * removed after the holidays. The HTML is rendered per request, so the date
 * check happens on the server and the page never flips after load.
 */
import { useEffect } from "react";

/** Season window, every year: 1 December – 7 January (Sofia time), inclusive. */
const START = { month: 12, day: 1 };
const END = { month: 1, day: 7 };

/**
 * Days the studio is closed over the holidays, as YYYY-MM-DD.
 * Official holidays 24–26 Dec and 1 Jan; 26 Dec 2026 is a Saturday, so the
 * day off moves to Monday 28 Dec. Update this list each year.
 */
export const HOLIDAY_CLOSED = ["2026-12-24", "2026-12-25", "2026-12-28", "2027-01-01"];

/** One line for the footer and the contact block. */
export const HOLIDAY_NOTE = "По празниците почиваме на 24, 25 и 28 декември и 1 януари.";

function sofiaParts(d: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sofia", month: "numeric", day: "numeric" }).formatToParts(d);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { month: get("month"), day: get("day") };
}

export function isXmas(d: Date = new Date()): boolean {
  const { month, day } = sofiaParts(d);
  if (month === START.month) return day >= START.day;
  if (month === END.month) return day <= END.day;
  return false;
}

/** schema.org: closed all day = opens and closes at 00:00 (Google's convention). */
export const HOLIDAY_HOURS_LD = HOLIDAY_CLOSED.map((date) => ({
  "@type": "OpeningHoursSpecification",
  validFrom: date,
  validThrough: date,
  opens: "00:00",
  closes: "00:00",
}));

/**
 * Pauses the snow while its hero is off screen (no animation work for a part of
 * the page nobody sees). Does nothing outside the season.
 */
export function useSnowPause(page?: string | null) {
  useEffect(() => {
    if (document.documentElement.dataset.season !== "xmas" || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).dataset.snow = e.isIntersecting ? "on" : "off";
    });
    document.querySelectorAll(".scroll-scrub__media, .wm-mj__frame, .wm-phero").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [page]);
}
