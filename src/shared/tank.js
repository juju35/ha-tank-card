// ── Tank ─────────────────────────────────────────────────────────────────────
// A tank is one level sensor: a share (%), a volume (L, m³, gal), a mass (kg, t, lb) or the distance from the top of the
// tank to the surface (cm, mm, m, in, with `height`). With `capacity` (litres, or kilograms for pellets) it gives the
// volume left. The use per day comes from a daily use sensor (`consumption`) when there is one, else from the recorder's
// daily statistics of the level over the last 30 days (a rise is a refill, not a negative use). The days left come from
// a sensor of the integration (`days_left`, OilFox's) when set, else from the volume and the use.
export const TK_TYPES = ["oil", "propane", "water", "pellets", "septic"];
export const TK_TYPE_NAMES = {
  septic: /septic|fosse|sickergrube|klärgrube|klaergrube|fossa|pozo|szambo|septik|beerput/i,
  oil: /oil|fioul|fuel|mazout|heiz|gasoil|oilfox|smartoil/i,
  propane: /propane|propan|lpg|gpl|mopeka/i,
  water: /water|eau|rain|pluie|regen|cistern|citerne/i,
  pellets: /pellet|granul|silo|wood|bois/i,
};
// The share of a full tank (0–1) a reading stands for, from its unit.
export const tkShare = (value, unit, { capacity, height }) => {
  if (value == null || !Number.isFinite(value)) return null;
  const u = String(unit || "%").trim();
  const clamp = (x) => Math.min(1, Math.max(0, x));
  if (u === "%" || u === "") return clamp(value / 100);
  const litres = { L: 1, l: 1, mL: 0.001, "m³": 1000, m3: 1000, gal: 3.785, "ft³": 28.317 }[u];
  if (litres) return capacity ? clamp((value * litres) / capacity) : null;
  const kg = { kg: 1, t: 1000, g: 0.001, lb: 0.4536 }[u];
  if (kg) return capacity ? clamp((value * kg) / capacity) : null;
  const cm = { cm: 1, mm: 0.1, m: 100, in: 2.54 }[u];
  if (cm) return height ? clamp((height - value * cm) / height) : null;
  return null;
};

export const tkNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// The tank's type: `tank_type`, else from the sensor's name, platform and unit (a mass is pellets).
export const tkType = (hass, id, configured) => {
  if (TK_TYPES.includes(configured)) return configured;
  const st = hass.states[id];
  const label = `${id} ${st?.attributes?.friendly_name || ""} ${hass.entities?.[id]?.platform || ""}`;
  if (/^(kg|t|lb)$/.test(st?.attributes?.unit_of_measurement || "")) return "pellets";
  // A septic tank first: "septic tank water level" is no rainwater.
  if (TK_TYPE_NAMES.septic.test(label)) return "septic";
  return TK_TYPES.find((t) => TK_TYPE_NAMES[t].test(label)) || "oil";
};

// The units a tank level sensor is read in: a share, a volume, a mass, a distance from the top (exact, so "mL" or "lm"
// never pass).
export const TK_UNITS = new Set(["%", "L", "l", "m³", "m3", "gal", "kg", "t", "cm", "mm"]);
// The tank level sensors of the home, most likely first: for the card picker's first config.
export const tkSources = (hass) =>
  Object.keys(hass.states || {}).filter((id) => {
    if (!id.startsWith("sensor.")) return false;
    const st = hass.states[id];
    const label = `${id} ${st.attributes?.friendly_name || ""} ${hass.entities?.[id]?.platform || ""}`;
    return /tank|cuve|citerne|silo|oilfox|mopeka|level|niveau|fill|septic|fosse/i.test(label) && TK_UNITS.has(String(st.attributes?.unit_of_measurement ?? "").trim()) && !/battery|batterie|signal|rssi/i.test(label);
  });

// Each day's use and refill, from the daily mean levels ([{ start, mean }], oldest first) turned into volumes: a fall is
// the use of the day, a rise of more than 3 % of the tank a refill (no use that day).
export const tkDays = (rows, toVolume, capacity) =>
  tkSteps(rows, toVolume, (a, b, t) => {
    const refill = b - a > capacity * 0.03;
    return { t, use: refill ? 0 : Math.max(0, a - b), refill };
  });
// Each pair of following daily means, as volumes (a missing one skipped), handed to `step`.
const tkSteps = (rows, toVolume, step) => {
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const a = toVolume(rows[i - 1].mean);
    const b = toVolume(rows[i].mean);
    if (a != null && b != null) out.push(step(a, b, rows[i].start));
  }
  return out;
};

// The average use per day over the last `n` days without a refill (null when there are fewer than 3).
export const tkAverage = (days, n) => {
  const kept = days.filter((d) => !d.refill).slice(-n);
  return kept.length >= 3 ? kept.reduce((s, d) => s + d.use, 0) / kept.length : null;
};

// ── Septic tank ──────────────────────────────────────────────────────────────
// A septic tank fills up: its level is a level sensor when there is one, else the water that went into it since it was
// last emptied — the water meter's daily changes (the recorder's statistics, in litres), less the meters of the water
// that goes elsewhere (`exclude`: the garden tap, the pool). The days are those of Home Assistant's time zone.
export const tkZone = (hass) => (hass?.locale?.time_zone === "local" ? undefined : hass?.config?.time_zone) || undefined;
// The wall clock of `t` in `tz`, read as if it were UTC (ms): its parts in that zone.
export const tkWall = (t, tz) => {
  try {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date(t))
        .map((x) => [x.type, x.value]),
    );
    return Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  } catch {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes());
  }
};
// The calendar day of `t` in `tz`, as "YYYY-MM-DD".
export const tkDayKey = (t, tz) => new Date(tkWall(t, tz)).toISOString().slice(0, 10);
// Midnight of the day "YYYY-MM-DD" in `tz` (ms): the UTC midnight less the zone's offset (twice, for a change of time).
export const tkMidnight = (key, tz) => {
  const utc = Date.parse(`${key}T00:00:00Z`);
  let t = utc;
  for (let i = 0; i < 2; i++) t = utc - (tkWall(t, tz) - t);
  return t;
};
// When the tank was last emptied (ms, that day's midnight for a date): an input_datetime, a date or timestamp sensor, or a
// date written in the config ("2026-03-18").
export const tkEmptiedAt = (hass, value, tz) => {
  if (!value) return null;
  const st = /^[a-z_]+\.[a-z0-9_]+$/.test(value) ? hass.states[value] : undefined;
  if (/^[a-z_]+\.[a-z0-9_]+$/.test(value) && !st) return null;
  const text = st ? st.state : String(value);
  if (st && ["unavailable", "unknown", ""].includes(text)) return null;
  // An input_button (or a button): the last time it was pressed.
  if (st && /^(input_)?button\./.test(value)) {
    const t = Date.parse(text);
    return Number.isFinite(t) ? t : null;
  }
  const day = String(text).match(/^(\d{4}-\d{2}-\d{2})(?:[ T]00:00(?::00)?)?$/);
  if (day) return tkMidnight(day[1], tz);
  const t = Date.parse(text);
  return Number.isFinite(t) ? t : null;
};
// Each day's water into the tank, from the recorder's daily changes (`stats`: id → [{ start, change }]): the meter's,
// less the excluded meters' (never below 0), from the day it was emptied; that day is marked.
export const tkInflowDays = (stats, meter, exclude, since) => {
  const byStart = (id) => new Map((stats?.[id] || []).map((r) => [typeof r.start === "number" ? r.start : new Date(r.start).getTime(), Number(r.change) || 0]));
  const main = byStart(meter);
  const ex = exclude.map(byStart);
  return [...main.keys()]
    .sort((a, b) => a - b)
    .map((t) => {
      const v = Math.max(0, main.get(t) - ex.reduce((s, m) => s + (m.get(t) || 0), 0));
      return { t, use: v, refill: since != null && t <= since && t + 864e5 > since, after: since == null || t + 864e5 > since };
    });
};
// The same from a level sensor's daily means turned into volumes: a rise is the water in, a fall of a fifth of the tank or
// more is an emptying (that day is marked).
export const tkFillDays = (rows, toVolume, capacity) =>
  tkSteps(rows, toVolume, (a, b, t) => {
    const refill = a - b > capacity * 0.2;
    return { t, use: refill ? 0 : Math.max(0, b - a), refill };
  });

// The Intl formats, made once per language and options (a render formats many numbers).
export const tkIntlCache = new Map();
export const tkIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!tkIntlCache.has(key)) tkIntlCache.set(key, new Kind(lang, opts));
  return tkIntlCache.get(key);
};
