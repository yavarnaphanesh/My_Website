// Day/night theme ("sky"). One place for the rules, used by the inline script in
// layout.tsx (before first paint) and by the nav's theme switch (after hydration).
//
// Order: ?sky=day|night in the URL, then a saved manual choice (localStorage "sky"),
// then the clock in Hyderabad: day 06:00–17:59, night 18:00–05:59.

export type Sky = "day" | "night";

export const SKY_STORAGE_KEY = "sky";
export const DAY_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;

/** The sky the clock says it should be, in the given IANA time zone. */
export function clockSky(timeZone: string, now = new Date()): Sky {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone }).format(now));
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? "day" : "night";
}

/** Save a manual Light/Dark choice and apply it to <html> (stops following the clock). */
export function applySky(sky: Sky) {
  try {
    localStorage.setItem(SKY_STORAGE_KEY, sky);
  } catch {}
  const html = document.documentElement;
  html.dataset.sky = sky;
  html.dataset.skyMode = "manual";
}

/** Inline, dependency-free version of the same rules, run in <head> before paint. */
export function skyBootScript(timeZone: string) {
  return `(function(){var h=document.documentElement;try{
var q=new URLSearchParams(location.search).get("sky"),m="manual";
if(q!=="day"&&q!=="night"){q=null;try{q=localStorage.getItem(${JSON.stringify(SKY_STORAGE_KEY)});}catch(e){}}
if(q!=="day"&&q!=="night"){m="auto";var hr=+new Intl.DateTimeFormat("en-GB",{hour:"numeric",hourCycle:"h23",timeZone:${JSON.stringify(timeZone)}}).format(new Date());q=(hr>=${DAY_START_HOUR}&&hr<${NIGHT_START_HOUR})?"day":"night";}
h.dataset.sky=q;h.dataset.skyMode=m;
}catch(e){h.dataset.sky="day";h.dataset.skyMode="auto";}})();`;
}
