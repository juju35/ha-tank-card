/**
 * tank-card / tank-mini-card: a tank's level, illustrated. Heating oil, propane, rainwater or pellets: the days left at the
 * current use, the runway to empty with the date to order by and the delivery time, the level, the use and the history.
 * https://github.com/juju35/ha-tank-card
 */

// The badge's icon of each state (its colour is the stylesheet's).
const TK_ICONS = { oil: "mdi:storage-tank", propane: "mdi:propane-tank", water: "mdi:water-well", pellets: "mdi:silo", bottles: "mdi:gas-cylinder", septic: "mdi:storage-tank-outline" };
// The colour of what is inside, per type.
const TK_FILL = { oil: "#d9822b", propane: "#8fb3d1", water: "#3b8fd9", pellets: "#b07a3e", bottles: "#8fb3d1", septic: "#8d9a66" };
// Gas bottles (`bottles`): the kilograms of gas in a full bottle (13 kg of butane, the common size in Europe).
const TK_BOTTLE_KG = 13;
// Defaults per type: the capacity (litres, kilograms for pellets).
const TK_CAPACITY = { oil: 1500, propane: 500, water: 5000, pellets: 3000, septic: 3000 };
// A septic tank: from this share it is nearly full (the dashed line inside turns red).
const TK_SEPTIC_HIGH = 0.85;
// One loop of the banner's animation (s): the surface of a liquid sways once.
const TK_LOOP = 3;
// The level's history is fetched again every hour.
const TK_REFRESH = 60 * 60 * 1000;
const TK_DAY = 24 * 3.6e6;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 200 × 80, drawn to the banner's right edge. A boiler room's wall and a small window
// (hidden on narrow cards), then the tank of the type, filled to its level with what it holds (the surface of a liquid
// sways a little): heating oil and propane in a tank lying on its two feet, with its filler cap and its gauge, the needle
// at the level; pellets in a silo standing on its legs, its cone and its outlet under it; rainwater in a ribbed cistern
// on its slab, the downpipe coming in at its top and its tap at the bottom; a septic tank buried in the garden, seen in
// section beside the house's wall. By night (the dark theme) the room is darker.
const tkScene = ({ night, share, type, animate, uid, bottles }) => {
  const s = share == null ? 0 : Math.min(1, Math.max(0, share));
  const [wall, joint] = night ? ["#2c3034", "#363a40"] : ["#efe9df", "#ddd5c8"];
  const body = night ? ["#3d444e", "#59616c"] : ["#eef1f4", "#9aa3ae"];
  const fill = share == null ? (night ? "#4a515b" : "#d5dae1") : type === "septic" && night ? "#5d6743" : TK_FILL[type];
  const rows = [20, 32, 44, 56, 68].map((ly) => `<line x1="0" y1="${ly}" x2="200" y2="${ly}"/>`).join("");
  const stroke = night ? "#555b63" : "#c9ced6";
  const room = `<rect width="200" height="80" fill="${wall}"/><g stroke="${joint}" stroke-width=".8">${rows}</g>
    <g class="win"><rect x="8" y="8" width="30" height="24" rx="2" fill="${night ? "#1d2a3a" : "#fff"}" stroke="${stroke}"/><line x1="23" y1="8" x2="23" y2="32" stroke="${stroke}"/></g>`;
  // A liquid's surface: a wave over the inside's width, swaying when animated.
  const liquid = (ix, iw, top, bottom) => {
    const sway = animate && share != null ? `<animateTransform attributeName="transform" type="translate" values="0 0;-12 0;0 0" dur="${TK_LOOP}s" repeatCount="indefinite"/>` : "";
    const waves = " t24 0".repeat(Math.ceil((iw + 20) / 24));
    return `<path d="M${ix - 10} ${top} q12 -2.5 24 0${waves} V${bottom + 4} H${ix - 10}Z" fill="${fill}" opacity=".92">${sway}</path>`;
  };
  if (type === "bottles") {
    // Gas bottles standing side by side on the floor, each filled to its level (`bottles`: [{ share, role }]): a
    // cylinder with rounded shoulders, its collar and valve on top, a pigtail hose from each valve to the changeover
    // valve on the wall, whose indicator is green on the first bottle and red once it has switched to the spare.
    const list = (bottles || []).slice(0, 3);
    const n = Math.max(1, list.length);
    const bw = 30;
    const gap = 14;
    const x0 = 200 - 12 - n * bw - (n - 1) * gap;
    const [y, h] = [26, 54];
    const shell = (x) => `M${x} ${y + 10} Q${x} ${y} ${x + 8} ${y} H${x + bw - 8} Q${x + bw} ${y} ${x + bw} ${y + 10} V${y + h - 3} Q${x + bw} ${y + h} ${x + bw - 3} ${y + h} H${x + 3} Q${x} ${y + h} ${x} ${y + h - 3}Z`;
    const valveX = x0 + (n * bw + (n - 1) * gap) / 2;
    const reserve = !!bottles?.reserve;
    const bodies = list
      .map((b, i) => {
        const x = x0 + i * (bw + gap);
        const bs = b.share == null ? 0 : Math.min(1, Math.max(0, b.share));
        const [ix, iw, top, bottom] = [x + 2, bw - 4, y + 2 + (h - 4) * (1 - bs), y + h - 2];
        const gas = b.share == null ? (night ? "#4a515b" : "#d5dae1") : TK_FILL.bottles;
        const surface = `<path d="M${ix - 10} ${top} q12 -2 24 0 t24 0 t24 0 V${bottom + 4} H${ix - 10}Z" fill="${gas}" opacity=".92">${
          animate && b.share != null ? `<animateTransform attributeName="transform" type="translate" values="0 0;-12 0;0 0" dur="${TK_LOOP}s" repeatCount="indefinite"/>` : ""
        }</path>`;
        const hose = `<path d="M${x + bw / 2} ${y - 6} C${x + bw / 2} ${y - 16} ${valveX} ${y - 4} ${valveX} 12" stroke="${night ? "#7b8794" : "#59616c"}" stroke-width="2" fill="none"/>`;
        return `${hose}<defs><clipPath id="tk${uid}b${i}"><path d="${shell(x)}"/></clipPath></defs>
          <path d="${shell(x)}" fill="${body[0]}" stroke="${body[1]}" stroke-width="2"/>
          <g clip-path="url(#tk${uid}b${i})">${surface}</g>
          <rect x="${x + 7}" y="${y - 5}" width="${bw - 14}" height="6" rx="2" fill="${body[1]}"/>
          <rect x="${x + bw / 2 - 3}" y="${y - 9}" width="6" height="5" rx="1" fill="#7b8794"/>
          <path d="M${x + 4} ${y + 16} H${x + bw - 4}" stroke="${body[1]}" stroke-width="1" opacity=".6"/>`;
      })
      .join("");
    return `${room}${bodies}
      <rect x="${valveX - 9}" y="4" width="18" height="11" rx="3" fill="${night ? "#59616c" : "#9aa3ae"}"/>
      <circle class="valve" cx="${valveX}" cy="9.5" r="3.4" fill="${reserve ? "#e03131" : "#2f9e44"}" stroke="${night ? "#2c3034" : "#fff"}" stroke-width="1"/>`;
  }
  if (type === "pellets") {
    // The silo: a cylinder with a domed top, its cone and outlet under it, on four legs (two seen).
    const [x, y, w, h] = [96, 6, 44, 48];
    // The inside runs down into the cone: an empty silo shows no pellets in it.
    const [ix, iy, iw, ih] = [x + 2, y + 2, w - 4, h + 10];
    const top = iy + ih * (1 - s);
    const pile = `<path d="M${ix} ${top + 3} Q${ix + iw / 2} ${top - 4} ${ix + iw} ${top + 3} V${y + h + 14} H${ix}Z" fill="${fill}"/>${[0, 1, 2]
      .map((k) => `<circle cx="${ix + 9 + k * 11}" cy="${top + 7 + (k % 2) * 4}" r="1.3" fill="#8a5a2b"/>`)
      .join("")}`;
    const shell = `M${x} ${y + 8} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + 8} V${y + h} L${x + w / 2 + 6} ${y + h + 12} H${x + w / 2 - 6} L${x} ${y + h}Z`;
    return `${room}
      <path d="M${x + 3} ${y + h} L${x - 4} 80 M${x + w - 3} ${y + h} L${x + w + 4} 80" stroke="#7b8794" stroke-width="4"/>
      <defs><clipPath id="tk${uid}"><path d="${shell}"/></clipPath></defs>
      <path d="${shell}" fill="${body[0]}" stroke="${body[1]}" stroke-width="2"/>
      <g clip-path="url(#tk${uid})">${pile}</g>
      <rect x="${x + w / 2 - 4}" y="${y + h + 12}" width="8" height="8" fill="${body[1]}"/>
      <path d="M${x} ${y + h} H${x + w}" stroke="${body[1]}" stroke-width="1.5"/>`;
  }
  if (type === "water") {
    // The cistern: a ribbed tank on its slab, the downpipe from the gutter into its lid, a tap near the bottom.
    const [x, y, w, h] = [72, 18, 72, 54];
    const [ix, iy, iw, ih] = [x + 2, y + 2, w - 4, h - 4];
    const top = iy + ih * (1 - s);
    const ribs = [y + 14, y + 27, y + 40].map((ry) => `<line x1="${x}" y1="${ry}" x2="${x + w}" y2="${ry}"/>`).join("");
    return `${room}
      <path d="M${x + 14} 0 V${y - 2}" stroke="${body[1]}" stroke-width="5" fill="none"/>
      <rect x="${x - 6}" y="${y + h}" width="${w + 12}" height="8" fill="#9aa1a9"/>
      <defs><clipPath id="tk${uid}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="6"/></clipPath></defs>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${body[0]}" stroke="${body[1]}" stroke-width="2"/>
      <g clip-path="url(#tk${uid})">${liquid(ix, iw, top, iy + ih)}</g>
      <g stroke="${body[1]}" stroke-width="1.2" opacity=".7">${ribs}</g>
      <rect x="${x + 8}" y="${y - 4}" width="${w - 16}" height="5" rx="2" fill="${body[1]}"/>
      <path d="M${x + w} ${y + h - 10} h7 v4" stroke="${body[1]}" stroke-width="3" fill="none"/>`;
  }
  if (type === "septic") {
    // The garden cut away beside the house's wall (the banner's wall, as the other tanks' boiler room): the sky, the
    // lawn and the soil in section, the tank buried in it with its two risers and their lids on the lawn, the inlet pipe
    // out of the wall and the outlet towards the drain field. Inside, the sludge at the bottom, the liquid above it to
    // the level (its surface sways), a thin scum on top; the dashed line where it is full turns red once nearly full.
    const sky = night ? ["#111a28", "#1d2a3c"] : ["#cfe2f1", "#eef5fa"];
    const [grass, soil, grit] = night ? ["#3f5634", "#3a3128", "#332b23"] : ["#7fa65a", "#a98d6c", "#9a7f60"];
    const [conc, conc2] = night ? ["#4a4740", "#6b665d"] : ["#d4cfc6", "#a9a399"];
    const pipe = night ? "#5f666f" : "#8b939c";
    const [x, y, w, h] = [44, 44, 112, 32];
    const [ix, iy, iw, ih] = [x + 3, y + 3, w - 6, h - 6];
    const top = iy + ih * (1 - s);
    const sludge = iy + ih * (1 - s * 0.38);
    const [slu, scum] = night ? ["#4f3a26", "#7d7558"] : ["#6e5236", "#c2b48a"];
    const high = share != null && s >= TK_SEPTIC_HIGH;
    const dots = Array.from({ length: 26 }, (_, k) => `<circle cx="${26 + ((k * 37) % 172)}" cy="${38 + ((k * 13) % 40)}" r=".9" fill="${grit}"/>`).join("");
    const lids = [62, 128]
      .map((rx) => `<rect x="${rx}" y="31" width="14" height="${y - 30}" fill="${conc}" stroke="${conc2}" stroke-width="1.2"/><rect x="${rx - 3}" y="29" width="20" height="4" rx="1.5" fill="${night ? "#7b8794" : "#5d6670"}"/>`)
      .join("");
    return `<rect width="200" height="80" fill="${wall}"/><g stroke="${joint}" stroke-width=".8">${rows}</g>
      <defs><linearGradient id="tk${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
      <clipPath id="tk${uid}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="5"/></clipPath></defs>
      <rect x="22" width="178" height="34" fill="url(#tk${uid}s)"/><rect x="22" y="34" width="178" height="46" fill="${soil}"/>${dots}
      <rect x="22" y="31" width="178" height="4" fill="${grass}"/><rect x="20" width="3" height="80" fill="${joint}"/>
      <path d="M20 54 H${x + 2}" stroke="${pipe}" stroke-width="4" fill="none"/><circle cx="20" cy="54" r="3.2" fill="${conc2}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${conc}" stroke="${conc2}" stroke-width="2"/>
      <g clip-path="url(#tk${uid})"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="${night ? "#2a2824" : "#efeae0"}"/>
        ${share == null ? "" : `${liquid(ix, iw, top, iy + ih)}<rect x="${ix}" y="${(top - 0.5).toFixed(1)}" width="${iw}" height="2.2" fill="${scum}" opacity=".9"/>
        <path d="M${ix} ${sludge.toFixed(1)} q${iw / 4} -2 ${iw / 2} 0 t${iw / 2} 0 V${iy + ih} H${ix}Z" fill="${slu}"/>`}
        <path class="full${high ? " high" : ""}" d="M${ix} ${(iy + ih * 0.08).toFixed(1)} H${ix + iw}" stroke="${high ? "#e5484d" : conc2}" stroke-width="1" stroke-dasharray="3 2"/></g>
      ${lids}<path d="M${x + w - 2} 50 H200" stroke="${pipe}" stroke-width="4"/>`;
  }
  // Heating oil and propane: the tank lying on its two feet, its filler cap and its gauge.
  const [x, y, w, h] = [50, 22, 96, 46];
  const [ix, iy, iw, ih] = [x + 2, y + 2, w - 4, h - 4];
  const top = iy + ih * (1 - s);
  const angle = -120 + 240 * s;
  return `${room}
    <rect x="66" y="66" width="6" height="14" fill="#7b8794"/><rect x="124" y="66" width="6" height="14" fill="#7b8794"/>
    <defs><clipPath id="tk${uid}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${ih / 2}"/></clipPath></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${body[0]}" stroke="${body[1]}" stroke-width="2"/>
    <g clip-path="url(#tk${uid})">${liquid(ix, iw, top, iy + ih)}</g>
    <rect x="${x + 40}" y="${y - 8}" width="16" height="9" rx="2" fill="${body[1]}"/>
    <circle cx="${x + 48}" cy="${y + 23}" r="9" fill="${night ? "#2c3034" : "#fff"}" stroke="${body[1]}"/>
    <path d="M${x + 48} ${y + 23} v-7" stroke="#e8590c" stroke-width="2" stroke-linecap="round" transform="rotate(${angle.toFixed(1)} ${x + 48} ${y + 23})"/>`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const tkTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const tkPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? tkTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (tkTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

const tkIcon = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TK_SVG = {
  level: '<path d="M6 3h12v18H6z"/><path d="M6 13h12"/>',
  use: '<path d="M12 3c.8 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.3 1.2-3.6 2.3-4.5 0 1.8.9 3 2.2 3.2-.4-3-1-5.5 0-8.2z"/>',
  drop: '<path d="M12 3c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 9 7 12 3z"/>',
  date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
};

// ── Card ─────────────────────────────────────────────────────────────────────
class TankCard extends RcCard {
  static tag = "tank-card";
  static i18n = TK_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, show_history: true, animations: true, reorder_level: 25, delivery_days: 7 };

  // The first tank of the home.
  static getStubConfig(hass) {
    const entity = hass ? tkSources(hass)[0] : undefined;
    return entity ? { entity } : {};
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), TK_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  // Gas bottles: their level sensors (`bottles`, the one in service first), at most three.
  _bottleIds() {
    const b = this._config.bottles;
    return (Array.isArray(b) ? b : b ? [b] : []).map((x) => (typeof x === "string" ? x : x?.entity)).filter(Boolean).slice(0, 3);
  }

  // A septic tank read from the water meter (no level sensor): `water_meter`, with `tank_type: septic`.
  _meterMode() {
    const c = this._config;
    return c.tank_type === "septic" && !!c.water_meter && !c.entity;
  }

  // The meters of the water that goes elsewhere than the septic tank (`exclude`).
  _excluded() {
    const x = this._config.exclude;
    return (Array.isArray(x) ? x : x ? [x] : []).filter((id) => typeof id === "string" && id);
  }

  _entityId() {
    const c = this._config;
    if (this._bottleIds().length) return this._bottleIds()[0];
    if (this._meterMode()) return c.water_meter;
    // Without `entity`: the first tank of the home, looked for again only when the registry changes.
    return c.entity || rcMemo((this._memo ||= {}), "sources", [this._hass.entities], () => tkSources(this._hass))[0];
  }

  // The level's daily means over the last 31 days, from the recorder.
  async _fetch() {
    if (this._meterMode()) return this._fetchMeter();
    const h = this._hass;
    const id = this._entityId();
    if (!h?.callWS || !id || this._busy) return;
    const ids = this._bottleIds().length ? this._bottleIds() : [id];
    this._busy = true;
    const now = Date.now();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 31);
    try {
      const r = await h
        .callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: new Date(now).toISOString(), statistic_ids: ids, period: "day", types: ["mean"] })
        .catch(() => null);
      const read = (sid) => (r?.[sid] || []).map((x) => ({ start: typeof x.start === "number" ? x.start : new Date(x.start).getTime(), mean: Number(x.mean) })).filter((x) => Number.isFinite(x.mean));
      const rows = read(id);
      this._ws = { id, key: ids.join("|"), rows, all: Object.fromEntries(ids.map((sid) => [sid, read(sid)])), day: new Date(now).toDateString() };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  // A septic tank read from the water meter: the daily changes (litres) of the meter and the excluded ones, from the day
  // it was last emptied (31 days back at least, for the history).
  async _fetchMeter() {
    const h = this._hass;
    const c = this._config;
    if (!h?.callWS || this._busy) return;
    const tz = tkZone(h);
    const now = Date.now();
    const since = tkEmptiedAt(h, c.last_emptied, tz);
    const ids = [c.water_meter, ...this._excluded()];
    const key = `${ids.join("|")}@${since ?? ""}`;
    const back = tkMidnight(tkDayKey(now - 31 * TK_DAY, tz), tz);
    const start = since == null ? back : Math.min(back, tkMidnight(tkDayKey(since, tz), tz));
    this._busy = true;
    try {
      const r = await Promise.resolve(
        h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: ids, period: "day", types: ["change"], units: { volume: "L" } }),
      ).catch(() => null);
      this._ws = { key, stats: r || {}, since, day: tkDayKey(now, tz) };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits) {
    try {
      return tkIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  // A quantity in litres, or in kilograms (tonnes from 1000 kg) for pellets.
  _qty(v, type) {
    if (v == null) return "—";
    if (type === "bottles") return `${this._fmt(v, v < 100 ? 1 : 0)} kg`;
    if (type === "pellets") return v >= 1000 ? `${this._fmt(v / 1000, 1)} t` : `${this._fmt(v, 0)} kg`;
    return `${this._fmt(v, 0)} L`;
  }

  _date(t) {
    try {
      return tkIntl(Intl.DateTimeFormat, this._lang(), { month: "short", day: "numeric", timeZone: tkZone(this._hass) }).format(new Date(t));
    } catch {
      return new Date(t).toDateString();
    }
  }

  // Gas bottles: each bottle's gas (kg) and role, the changeover valve, the gas left, the use and when to swap.
  _collectBottles() {
    const h = this._hass;
    const c = this._config;
    const ids = this._bottleIds();
    const now = Date.now();
    const ws = this._ws;
    // Fetched again when any bottle changes, not only the first.
    const key = ids.join("|");
    if (h.callWS && !this._busy && (!ws || ws.key !== key || ws.day !== new Date(now).toDateString())) this._fetch();
    const size = Number(c.bottle_size) || TK_BOTTLE_KG;
    const tare = Number(c.tare) || 0;
    // A reading as kilograms of gas: a share, or a mass (a scale under the bottle: its empty weight `tare` taken off).
    const kgOf = (id, v) => {
      if (v == null) return null;
      const unit = h.states[id]?.attributes?.unit_of_measurement;
      const kg = { kg: 1, g: 0.001, lb: 0.4536 }[String(unit || "").trim()];
      const s = kg ? Math.min(1, Math.max(0, (v * kg - tare) / size)) : tkShare(v, unit, { capacity: size });
      return s == null ? null : s * size;
    };
    // The changeover valve: on (or "reserve") once it has switched to the spare bottle (its indicator turns red).
    const valveSt = c.changeover ? h.states[c.changeover] : undefined;
    const reserve = valveSt ? ["on", "reserve", "spare", "red", "2", "right"].includes(String(valveSt.state).toLowerCase()) : false;
    const list = ids.map((id, i) => {
      const kg = kgOf(id, tkNum(h.states[id]));
      return { id, n: i + 1, kg, share: kg == null ? null : kg / size };
    });
    const live = list.filter((b) => b.share != null);
    // In service: the spare once the valve has switched, else the first bottle that still holds gas.
    const service = valveSt ? (reserve && list.length > 1 ? 1 : 0) : Math.max(0, list.findIndex((b) => b.share != null && b.share >= 0.05));
    for (const b of list) b.role = b.share == null ? "offline" : b.share < 0.05 ? "empty" : b.n - 1 === service ? "service" : "spare";
    list.reserve = reserve;
    const capacity = size * list.length;
    // A bottle that does not answer (a sensor out of range) is left out of the gas left, not the whole card.
    const volume = live.length ? live.reduce((t, b) => t + b.kg, 0) : null;
    const share = volume == null ? null : volume / capacity;
    // The use: `consumption`, else the daily fall of all the bottles' gas together (a swapped bottle is a refill).
    const all = ws && ws.key === ids.join("|") ? ws.all || {} : {};
    const starts = (all[ids[0]] || []).map((r) => r.start);
    const rows = starts
      .map((start) => {
        const kgs = ids.map((id) => kgOf(id, (all[id] || []).find((r) => r.start === start)?.mean ?? null));
        return kgs.every((v) => v != null) ? { start, mean: kgs.reduce((a, b) => a + b, 0) } : null;
      })
      .filter(Boolean);
    const days = tkDays(rows, (v) => v, capacity).slice(-30);
    const use = tkNum(c.consumption ? h.states[c.consumption] : undefined) ?? tkAverage(days, 14);
    const week = tkAverage(days, 7);
    const before = tkAverage(days.slice(0, -7), 7);
    const daysLeft = use > 0 && volume != null ? volume / use : null;
    // The bottle in service runs out first: the day to swap it (none once every other bottle is empty).
    const cur = list[service];
    const spares = list.some((b) => b.role === "spare");
    const swapDays = use > 0 && cur?.kg != null && spares ? cur.kg / use : null;
    const reorder = Math.min(90, Math.max(0, Number(c.reorder_level ?? 25))) / 100;
    let state;
    if (!list.length || !live.length) state = list.length ? "offline" : "none";
    else if (live.every((b) => b.share < 0.05)) state = "empty";
    else if (reserve || list.some((b) => b.role === "empty") || (list.length === 1 && share <= reorder)) state = "swap";
    else state = "ok";
    return {
      none: state === "none",
      state,
      id: ids[0],
      type: "bottles",
      name: c.title || this._t("type_bottles"),
      share,
      volume,
      capacity,
      use,
      trend: week != null && before ? week / before - 1 : null,
      daysLeft,
      orderDays: null,
      swapDays,
      delivery: 0,
      water: false,
      days,
      now,
      useId: c.consumption || null,
      bottles: list,
      valve: c.changeover || null,
    };
  }

  // The tank's level, volume, use and dates.
  _collect() {
    if (this._bottleIds().length) return this._collectBottles();
    if (this._meterMode() || this._config.tank_type === "septic" || (this._entityId() && tkType(this._hass, this._entityId(), this._config.tank_type) === "septic")) return this._collectSeptic();
    const h = this._hass;
    const c = this._config;
    const id = this._entityId();
    const st = id ? h.states[id] : undefined;
    const now = Date.now();
    const ws = this._ws;
    // Fetched at first, every TK_REFRESH, and on a new day or a new sensor.
    if (id && h.callWS && !this._busy && (!ws || ws.id !== id || ws.day !== new Date(now).toDateString())) this._fetch();
    const type = id ? tkType(h, id, c.tank_type) : TK_TYPES.includes(c.tank_type) ? c.tank_type : "oil";
    const capacity = Number(c.capacity) || TK_CAPACITY[type];
    const opts = { capacity, height: Number(c.height) || null };
    const unit = st?.attributes?.unit_of_measurement;
    const share = tkShare(tkNum(st), unit, opts);
    const volume = share == null ? null : share * capacity;
    const toVolume = (v) => {
      const s = tkShare(v, unit, opts);
      return s == null ? null : s * capacity;
    };
    const rows = ws && ws.id === id ? ws.rows : [];
    const days = tkDays(rows, toVolume, capacity).slice(-30);
    const useSt = c.consumption ? h.states[c.consumption] : undefined;
    const use = tkNum(useSt) ?? tkAverage(days, 14);
    const week = tkAverage(days, 7);
    const before = tkAverage(days.slice(0, -7), 7);
    const leftSt = c.days_left ? h.states[c.days_left] : undefined;
    const daysLeft = tkNum(leftSt) ?? (use > 0 && volume != null ? volume / use : null);
    const reorder = Math.min(90, Math.max(0, Number(c.reorder_level ?? 25))) / 100;
    const delivery = Math.max(0, Number(c.delivery_days ?? 7));
    const water = type === "water";
    // The day to order by: early enough for the delivery to come before the tank is empty, and when it reaches the
    // reorder level at the latest.
    const toReorder = use > 0 && volume != null ? Math.max(0, (volume - reorder * capacity) / use) : null;
    const orderDays = water || daysLeft == null ? null : Math.max(0, Math.min(daysLeft - delivery, toReorder ?? Number.POSITIVE_INFINITY));
    let state;
    if (!st && !id) state = "none";
    else if (!st || share == null) state = "offline";
    else if (share < 0.05) state = "empty";
    else if (water) state = share < reorder ? "low" : "ok";
    else if (share <= reorder || (orderDays != null && orderDays <= 0)) state = "order_now";
    else if (orderDays != null && orderDays <= 14) state = "order_soon";
    else state = "ok";
    return {
      none: state === "none",
      state,
      id,
      type,
      name: c.title || this._t(`type_${type}`),
      share,
      volume,
      capacity,
      use,
      trend: week != null && before ? week / before - 1 : null,
      daysLeft,
      orderDays,
      delivery,
      water,
      days,
      now,
      useId: c.consumption || null,
    };
  }

  // A septic tank: what it holds (a level sensor, else the water in since it was emptied), the water in a day, the days
  // until it is full and the day to book its emptying by (`delivery_days` before).
  _collectSeptic() {
    const h = this._hass;
    const c = this._config;
    const tz = tkZone(h);
    const now = Date.now();
    const meter = this._meterMode();
    const id = this._entityId();
    const st = id ? h.states[id] : undefined;
    const capacity = Number(c.capacity) || TK_CAPACITY.septic;
    const since = tkEmptiedAt(h, c.last_emptied, tz);
    const ws = this._ws;
    let share = null;
    let days = [];
    if (meter) {
      const key = `${[c.water_meter, ...this._excluded()].join("|")}@${since ?? ""}`;
      if (h.callWS && !this._busy && (!ws || ws.key !== key || ws.day !== tkDayKey(now, tz))) this._fetch();
      const all = ws && ws.key === key ? tkInflowDays(ws.stats, c.water_meter, this._excluded(), since) : [];
      if (since != null && ws && ws.key === key) share = Math.min(1, all.filter((d) => d.after).reduce((t, d) => t + d.use, 0) / capacity);
      days = all.slice(-30);
    } else {
      if (id && h.callWS && !this._busy && (!ws || ws.id !== id || ws.day !== new Date(now).toDateString())) this._fetch();
      const unit = st?.attributes?.unit_of_measurement;
      const opts = { capacity, height: Number(c.height) || null };
      share = tkShare(tkNum(st), unit, opts);
      const toVolume = (v) => {
        const x = tkShare(v, unit, opts);
        return x == null ? null : x * capacity;
      };
      days = tkFillDays(ws && ws.id === id ? ws.rows : [], toVolume, capacity).slice(-30);
    }
    const volume = share == null ? null : share * capacity;
    // The water in a day: `consumption` (a daily sensor), else the last 14 days' average.
    const use = tkNum(c.consumption ? h.states[c.consumption] : undefined) ?? tkAverage(days, 14);
    const daysLeft = use > 0 && volume != null ? Math.max(0, (capacity - volume) / use) : null;
    const delivery = Math.max(0, Number(c.delivery_days ?? 7));
    const orderDays = daysLeft == null ? null : Math.max(0, daysLeft - delivery);
    // Emptied: `last_emptied`, else the last emptying the history shows.
    const emptied = since ?? [...days].reverse().find((d) => d.refill)?.t ?? null;
    let state;
    if (meter ? !h.states[c.water_meter] : !id) state = meter ? "offline" : "none";
    else if (meter && since == null) state = "no_emptied";
    else if (share == null) state = "offline";
    else if (share >= 0.95) state = "full";
    else if (orderDays != null && orderDays <= 0) state = "book_now";
    else if (share >= TK_SEPTIC_HIGH || (orderDays != null && orderDays <= 14)) state = "book_soon";
    else state = "ok";
    return {
      none: state === "none",
      state,
      id,
      type: "septic",
      name: c.title || this._t("type_septic"),
      share,
      volume,
      capacity,
      use,
      trend: null,
      daysLeft,
      orderDays,
      delivery,
      water: false,
      days,
      now,
      estimated: meter,
      emptied,
      useId: c.consumption || null,
      emptiedId: /^(input_datetime|input_button|button)\./.test(c.last_emptied || "") ? c.last_emptied : null,
      book: /^script\./.test(c.book_action || "") ? c.book_action : null,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The illustrated header: the badge (the type's icon, in the state's colour), the title and `sub` on the wall at the
  // left, the tank at the right, a 10 px concrete strip edge to edge. `ring`: the mini card's level around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = tkScene({ night, share: m.share, type: m.type, animate: this._animate(), uid: this._id(), bottles: m.bottles });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="${TK_ICONS[m.type]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 200 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // The status pill's place, on the banner and on the classic header (see tkPlacePill).
  _fitPill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      tkPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  _pct(m) {
    return m.share == null ? "—" : `${this._fmt(m.share * 100, 0)} %`;
  }

  _left(m) {
    const n = Math.round(m.daysLeft);
    return this._tn(m.type === "septic" ? "septic_days" : "days", n, { n: this._fmt(n, 0) });
  }

  // The quantity left and the days left (or the level); on a narrow card the quantity is left out, never the days cut.
  _sub(m) {
    if (m.none || m.state === "offline" || m.state === "no_emptied") return "";
    // A septic tank: what it holds of its capacity, "2,040 of 3,000 L".
    if (m.type === "septic") return rcEsc(this._t("of_total", { v: this._fmt(m.volume, 0), t: this._qty(m.capacity, m.type) }));
    return `<span class="sq">${rcEsc(this._qty(m.volume, m.type))} · </span>${rcEsc(m.daysLeft != null ? this._left(m) : this._pct(m))}`;
  }

  // The days left, big, and the quantity left of the capacity.
  _big(m) {
    // A septic tank: the water in a day at the right ("fills ≈ 310 L/day"), the quantity is in the header.
    const sp = m.type === "septic";
    const right = sp
      ? m.use != null
        ? this._t("fills", { v: this._t("per_day", { u: `${this._fmt(m.use, m.use < 10 ? 1 : 0)} L` }) })
        : ""
      : this._t("of_total", { v: this._qty(m.volume, m.type), t: this._qty(m.capacity, m.type) });
    const of = right ? `<span class="of">${rcEsc(right)}</span>` : "";
    if (m.daysLeft == null) return `<button class="big" data-id="${rcEsc(m.id)}"><b>${rcEsc(this._pct(m))}</b><span>${rcEsc(this._t("t_level"))}</span>${of}</button>`;
    const n = Math.round(m.daysLeft);
    // The label around the number, cut on a marker in place of {n}: whatever the language puts on either side.
    const [before, after] = this._t(rcPluralKey(TK_I18N, this._lang(), m.type === "septic" ? "septic_days" : "days", n), { n: "\u0000" }).split("\u0000");
    const label = (t) => (t.trim() ? `<span>${rcEsc(t.trim())}</span>` : "");
    return `<button class="big${sp ? " sp" : ""}" data-id="${rcEsc(m.id)}">${label(before)}<b>${rcEsc(this._fmt(n, 0))}</b>${label(after)}${of}</button>`;
  }

  // Gas bottles: a row per bottle (its gas as a small gauge, its role, kilograms and share), then the changeover valve.
  _bottlesBox(m) {
    const rows = m.bottles
      .map((b) => {
        const pct = b.share == null ? 0 : Math.round(b.share * 100);
        const role = b.role === "offline" ? this._t("st_offline") : this._t(`b_${b.role}`);
        return `<button class="bt r-${b.role}" data-id="${rcEsc(b.id)}"><span class="bg"><span style="height:${pct}%"></span></span><span class="bn">${rcEsc(this._t("bottle_n", { n: this._fmt(b.n, 0) }))}</span><span class="br">${rcEsc(role)}</span><span class="bk">${rcEsc(b.kg == null ? "—" : `${this._qty(b.kg, "bottles")} · ${this._fmt(pct, 0)} %`)}</span></button>`;
      })
      .join("");
    const valve = m.valve
      ? `<button class="vl${m.bottles.reserve ? " on" : ""}" data-id="${rcEsc(m.valve)}"><span class="vd"></span><span>${rcEsc(this._t("valve"))}</span><span class="vs">${rcEsc(m.bottles.reserve ? this._t("valve_reserve") : this._t("valve_main"))}</span></button>`
      : "";
    return `<div class="box bx"><div class="rh"><span>${rcEsc(this._t("bottles"))}</span>${m.use != null ? `<span>${rcEsc(this._t("at_use", { v: this._t("per_day", { u: `${this._fmt(m.use, m.use < 10 ? 2 : 0)} kg` }) }))}</span>` : ""}</div>${rows}${valve}</div>`;
  }

  // The runway from today to empty: the day to order by, the delivery time after it.
  _runway(m) {
    if (m.type === "bottles") return this._bottlesBox(m);
    if (m.type === "septic" && m.daysLeft != null && m.daysLeft > 0) return this._septicRunway(m);
    if (m.daysLeft == null || m.daysLeft <= 0) return `<div class="box hint">${rcEsc(this._t("no_history"))}</div>`;
    const span = Math.max(m.daysLeft, 1);
    const pct = (d) => `${Math.min(100, Math.max(0, (d / span) * 100)).toFixed(1)}%`;
    const unit = m.type === "pellets" ? "kg" : "L";
    const at = m.use != null ? `<span>${rcEsc(this._t("at_use", { v: this._t("per_day", { u: `${this._fmt(m.use, m.use < 10 ? 1 : 0)} ${unit}` }) }))}</span>` : "";
    const order =
      m.orderDays != null
        ? `<span class="om" style="left:${pct(m.orderDays)}"></span><span class="dz" style="left:${pct(m.orderDays)};width:${pct(Math.min(m.delivery, span - m.orderDays))}"></span>`
        : "";
    // The order label sits over its marker; near either end it is anchored to that end, in place of "Today" or "Empty".
    const op = m.orderDays != null ? (m.orderDays / span) * 100 : null;
    const edge = op == null ? "" : op < 15 ? " start" : op > 85 ? " end" : "";
    const labels =
      m.orderDays != null
        ? `<span class="rl ord${edge}" style="left:${pct(m.orderDays)}">${rcEsc(this._t("order_by"))}<br>${rcEsc(this._date(m.now + m.orderDays * TK_DAY))}</span>`
        : "";
    return `
      <div class="box rw">
        <div class="rh"><span>${rcEsc(this._t("runway"))}</span>${at}</div>
        <div class="bar t-${m.type}">${order}</div>
        <div class="rls">${edge === " start" ? "" : `<span class="rl first">${rcEsc(this._t("today"))}</span>`}${labels}${edge === " end" ? "" : `<span class="rl last">${rcEsc(this._t("empty_on"))}<br>${rcEsc(this._date(m.now + m.daysLeft * TK_DAY))}</span>`}</div>
        ${m.orderDays != null && m.delivery ? `<div class="dl">${rcEsc(this._t("delivery", { n: this._fmt(m.delivery, 0) }))}</div>` : ""}
      </div>`;
  }

  // A septic tank's runway to full: the level filled in, then the days left until it is full, the emptying company's
  // delay (`delivery_days`) hatched from the dashed "Book by" mark to full, as the other tanks' delivery time before
  // empty; under it "Today · 68 %", "Book by …" and "Full …" on one line.
  _septicRunway(m) {
    const share = m.share ?? 0;
    const book = Math.max(0, Math.min(m.daysLeft, m.orderDays ?? 0));
    const at = (d) => `${((share + ((1 - share) * d) / m.daysLeft) * 100).toFixed(1)}%`;
    const fill = `${(share * 100).toFixed(1)}%`;
    const use = m.use != null ? `<span>${rcEsc(this._t("at_use", { v: this._t("per_day", { u: `${this._fmt(m.use, m.use < 10 ? 1 : 0)} L` }) }))}</span>` : "";
    const marks =
      m.orderDays != null
        ? `<span class="sz" style="left:${at(book)};right:0"></span><span class="sm" style="left:${at(book)}"></span>`
        : "";
    const by = m.orderDays != null ? `<span class="sb">${rcEsc(`${this._t("book_by")} ${this._date(m.now + book * TK_DAY)}`)}</span>` : "";
    return `
      <div class="sec"><span>${rcEsc(this._t("runway_full"))}</span>${use}</div>
      <div class="box sr">
        <div class="trk"><span class="tf" style="width:${fill}"></span>${marks}</div>
        <div class="srl"><span>${rcEsc(`${this._t("today")} · ${this._pct(m)}`)}</span>${by}<span>${rcEsc(`${this._t("full_on")} ${this._date(m.now + m.daysLeft * TK_DAY)}`)}</span></div>
        ${m.orderDays != null && m.delivery ? `<div class="srn">${rcEsc(this._t("lead", { n: this._fmt(m.delivery, 0) }))}</div>` : ""}
      </div>`;
  }

  // "in 3 d", or "Today".
  _in(days) {
    const n = Math.round(days);
    return n <= 0 ? this._t("today") : this._t("in_days", { n: this._fmt(n, 0) });
  }

  // "9 days ago", "2 months ago", "last year": the language's own words (Intl), past a month and a half in months.
  _ago(days) {
    const rel = new Intl.RelativeTimeFormat(this._lang(), { numeric: "auto" });
    if (days < 45) return rel.format(-days, "day");
    return days < 548 ? rel.format(-Math.round(days / 30.44), "month") : rel.format(-Math.round(days / 365.25), "year");
  }

  _tileRow(m) {
    const unit = m.type === "pellets" || m.type === "bottles" ? "kg" : "L";
    const tile = (icon, label, value, small, sub, id) =>
      `<button class="xt"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="xh">${tkIcon(TK_SVG[icon])}<span class="xl">${rcEsc(this._t(label))}</span></span><span class="xv">${rcEsc(value)}${small ? `<small>${rcEsc(small)}</small>` : ""}</span>${sub ? `<span class="xs">${rcEsc(sub)}</span>` : ""}</button>`;
    const trend = m.trend != null && Math.round(m.trend * 100) !== 0 ? this._t("vs_week", { v: `${m.trend >= 0 ? "+" : "−"}${this._fmt(Math.abs(m.trend) * 100, 0)} %` }) : "";
    // The use's icon: a flame for a fuel, a drop for rainwater.
    const icon = m.water ? "drop" : "use";
    const digits = m.type === "bottles" && m.use < 1 ? 2 : m.use < 10 ? 1 : 0;
    const useLabel = m.type === "septic" ? "t_inflow" : "t_use";
    const use = m.use != null ? tile(m.type === "septic" ? "drop" : icon, useLabel, this._fmt(m.use, digits), this._t("per_day", { u: unit }), trend, m.useId) : tile(m.type === "septic" ? "drop" : icon, useLabel, "—", "", "", m.useId);
    // Gas bottles: the gas left in all of them, and the day the bottle in service is empty (to swap it).
    if (m.type === "bottles") {
      const swap =
        m.swapDays != null
          ? tile("date", "t_swap", this._date(m.now + m.swapDays * TK_DAY), "", this._in(m.swapDays))
          : tile("date", "t_empty", m.daysLeft != null ? this._date(m.now + m.daysLeft * TK_DAY) : "—", "", m.daysLeft != null ? this._in(m.daysLeft) : "");
      return `<div class="tiles">${tile("level", "t_gas", m.volume == null ? "—" : this._fmt(m.volume, m.volume < 100 ? 1 : 0), "kg", this._t("of_total", { v: this._pct(m), t: this._qty(m.capacity, m.type) }))}${use}${swap}</div>`;
    }
    // A septic tank: its level (estimated from the water meter), the water in a day, and when it was last emptied.
    if (m.type === "septic") {
      // Calendar days in Home Assistant's zone: emptied yesterday evening is 1 day ago, not 0.
      const tz = tkZone(this._hass);
      const ago = m.emptied != null ? Math.max(0, Math.round((tkMidnight(tkDayKey(m.now, tz), tz) - tkMidnight(tkDayKey(m.emptied, tz), tz)) / TK_DAY)) : null;
      // Plain tiles: the label, the value with its unit, a line under it.
      const pt = (label, value, sub, id, cls = "") =>
        `<button class="xt sp${cls}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="xl">${rcEsc(this._t(label))}</span><span class="xv">${rcEsc(value)}</span>${sub ? `<span class="xs">${rcEsc(sub)}</span>` : ""}</button>`;
      const level = pt("t_level", m.share == null ? "—" : this._pct(m), m.estimated ? this._t("estimated") : "", m.id, " lv");
      const inflow = pt("t_inflow", m.use != null ? this._t("per_day", { u: `${this._fmt(m.use, digits)} L` }) : "—", this._meterMode() ? this._t("from_meter") : "", m.useId);
      const emptied = pt("t_emptied", m.emptied != null ? this._date(m.emptied) : "—", ago != null ? this._ago(ago) : "", m.emptiedId);
      return `<div class="tiles">${level}${inflow}${emptied}</div>`;
    }
    const date =
      m.orderDays != null
        ? tile("date", "t_order", this._date(m.now + m.orderDays * TK_DAY), "", this._in(m.orderDays))
        : tile("date", "t_empty", m.daysLeft != null ? this._date(m.now + m.daysLeft * TK_DAY) : "—", "", m.daysLeft != null ? this._in(m.daysLeft) : "");
    return `<div class="tiles">${tile("level", "t_level", m.share == null ? "—" : this._fmt(m.share * 100, 0), "%", "", m.id)}${use}${date}</div>`;
  }

  // The last 30 days: the use of each day, a refill marked.
  _history(m) {
    if (this._config.show_history === false || m.days.length < 3) return "";
    const max = Math.max(...m.days.map((d) => d.use), 0.001);
    const total = m.days.reduce((s, d) => s + d.use, 0);
    const bars = m.days
      .map((d) => {
        const hgt = Math.max(2, Math.round((d.use / max) * 48));
        return d.refill
          ? `<span class="hb rf" title="${rcEsc(`${this._date(d.t)} · ${this._t(m.type === "bottles" ? "swapped" : m.type === "septic" ? "emptied" : "refill")}`)}"></span>`
          : `<span class="hb" style="height:${hgt}px" title="${rcEsc(`${this._date(d.t)} · ${this._qty(d.use, m.type)}`)}"></span>`;
      })
      .join("");
    // A septic tank: the heading above the bars, no box, today's bar in full colour.
    if (m.type === "septic") return `<div class="sec"><span>${rcEsc(this._t("into_30"))}</span><span>${rcEsc(this._qty(total, m.type))}</span></div><div class="hbs sh t-septic">${bars}</div>`;
    return `<div class="box hs"><div class="rh"><span>${rcEsc(this._t("last_30"))}</span><span>${rcEsc(this._t("used_total", { v: this._qty(total, m.type) }))}</span></div><div class="hbs t-${m.type}">${bars}</div></div>`;
  }

  // A septic tank's buttons: "Tank emptied" (the `last_emptied` helper set to today, or its button pressed) and "Book the
  // emptying" (`book_action`, a script). Outlined, never filled.
  _actions(m) {
    if (m.type !== "septic") return "";
    const b = (act, icon, label) => `<button class="act" data-act="${act}"><ha-icon icon="${icon}"></ha-icon><span>${rcEsc(this._t(label))}</span></button>`;
    const out = [m.emptiedId && b("emptied", "mdi:check", "emptied_btn"), m.book && b("book", "mdi:calendar-plus", "book_btn")].filter(Boolean);
    return out.length ? `<div class="acts">${out.join("")}</div>` : "";
  }

  _draw(m) {
    const c = this._config;
    const status = this._t(`st_${m.state === "none" ? "offline" : m.state}`);
    const parts = [m.state, m.id, m.type, m.share, m.capacity, m.use, m.trend, m.daysLeft, m.orderDays, m.delivery, m.days, m.bottles && m.bottles.map((b) => [b.kg, b.role]), m.bottles?.reserve, m.swapDays, m.emptied, m.emptiedId, m.book, new Date(m.now).toDateString(), this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, "", m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${TK_ICONS[m.type]}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none || m.state === "offline" || m.state === "no_emptied") {
      this._paint(m.state, `${head}<div class="box hint">${rcEsc(this._t(m.none ? "no_tank" : m.state === "no_emptied" ? "no_emptied" : "st_offline"))}</div>${m.state === "no_emptied" ? this._actions(m) : ""}`, "", dk);
      this._fitPill();
      return;
    }
    this._paint(m.state, head + this._big(m) + this._runway(m) + this._tileRow(m) + this._history(m) + this._actions(m), "", dk);
    this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    for (const b of root.querySelectorAll(".act[data-act]") || []) b.addEventListener("click", () => this._act(b.dataset.act));
  }

  // "Tank emptied": an input_datetime set to today (Home Assistant's day), a button pressed; "Book the emptying": the
  // script run.
  _act(act) {
    const m = this._items;
    const h = this._hass;
    if (act === "book" && m?.book) rcCall(h, "script", "turn_on", { entity_id: m.book });
    if (act !== "emptied" || !m?.emptiedId) return;
    const id = m.emptiedId;
    if (id.startsWith("input_datetime.")) {
      const st = h.states[id];
      const date = tkDayKey(Date.now(), tkZone(h));
      rcCall(h, "input_datetime", "set_datetime", st?.attributes?.has_time ? { entity_id: id, datetime: `${date} 00:00:00` } : { entity_id: id, date });
    } else rcCall(h, id.split(".")[0], "press", { entity_id: id });
  }

  static styles = `
    :host { --tk-oil: #d9822b; --tk-propane: #8fb3d1; --tk-water: #3b8fd9; --tk-pellets: #b07a3e; --tk-septic: #8b6a3e; --tk-order: #b23a10; }
    ha-card.lvl-ok { --c: #2f9e44; }
    ha-card.lvl-order_soon, ha-card.lvl-low, ha-card.lvl-swap, ha-card.lvl-book_soon { --c: #e8590c; }
    ha-card.lvl-order_now, ha-card.lvl-empty, ha-card.lvl-book_now, ha-card.lvl-full { --c: var(--rc-alert); }
    ha-card.lvl-offline, ha-card.lvl-none, ha-card.lvl-no_emptied { --c: var(--rc-idle); }
    ha-card.dk { --tk-order: #ff8a65; }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { margin-top: 10px; border-radius: 12px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .hint { font-size: 13px; color: var(--secondary-text-color); }
    .big { all: unset; cursor: pointer; display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; margin-top: 12px; min-width: 0; width: 100%; box-sizing: border-box; }
    .big:focus-visible, .xt:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .big b { font-size: 40px; font-weight: 500; line-height: 1; color: var(--primary-text-color); }
    .big span { font-size: 15px; color: var(--secondary-text-color); }
    .big .of { margin-left: auto; font-size: 13px; }
    .rh { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--secondary-text-color); margin-bottom: 10px; }
    .rh span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bar { position: relative; height: 24px; border-radius: 12px; --f: var(--tk-oil);
           background: linear-gradient(90deg, var(--f) 0%, color-mix(in srgb, var(--f) 55%, transparent) 70%, color-mix(in srgb, var(--f) 22%, transparent) 100%); }
    .t-propane, .t-bottles { --f: var(--tk-propane); } .t-water { --f: var(--tk-water); } .t-pellets { --f: var(--tk-pellets); } .t-oil { --f: var(--tk-oil); } .t-septic { --f: var(--tk-septic); }
    /* A septic tank fills up: the runway darkens towards full. */
    .bar.t-septic { background: linear-gradient(90deg, color-mix(in srgb, var(--f) 22%, transparent) 0%, color-mix(in srgb, var(--f) 55%, transparent) 30%, var(--f) 100%); }
    /* A septic tank: the big days to emptying, the section headings above their boxes, the runway's track, plain tiles
       and today's bar in full colour. */
    .big.sp b { font-size: 34px; font-weight: 800; }
    .big.sp > span:not(.of) { font-size: 15px; font-weight: 600; color: var(--primary-text-color); }
    .big.sp .of { font-size: 12px; }
    .sec { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 14px 2px 8px; font-size: 12px; color: var(--secondary-text-color); }
    .sec > span:first-child { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
    .sec span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sec + .box { margin-top: 0; }
    .sr { padding: 10px; border-radius: 10px; }
    .trk { position: relative; height: 16px; border-radius: 8px; background: #e4e6ea; }
    .dk .trk { background: #3a404b; }
    .trk .tf { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 8px 0 0 8px; background: var(--tk-septic); }
    .trk .sz { position: absolute; top: 0; bottom: 0; border-radius: 0 8px 8px 0; background: repeating-linear-gradient(135deg, transparent 0 4px, rgba(204,59,59,.28) 4px 7px); }
    .trk .sm { position: absolute; top: -4px; bottom: -4px; margin-left: -1px; border-left: 2px dashed #cc3b3b; }
    .srl { display: flex; justify-content: space-between; gap: 8px; margin-top: 6px; font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
    .srl .sb { color: #cc3b3b; font-weight: 700; }
    .srn { margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    .xt.sp { gap: 1px; padding: 8px 10px; justify-content: flex-start; }
    .xt.sp .xl { font-size: 11px; }
    .xt.sp .xv { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .xt.sp.lv .xv { color: var(--tk-septic); }
    .xt.sp .xs { font-size: 11px; margin-top: 1px; }
    .hbs.sh { height: 40px; }
    .hbs.sh .hb { background: color-mix(in srgb, var(--f) 40%, transparent); border-radius: 4px 4px 2px 2px; }
    .hbs.sh .hb:last-child { background: var(--f); }
    .hbs.sh .hb.rf { height: 40px; background: repeating-linear-gradient(0deg, color-mix(in srgb, #2f9e44 45%, transparent) 0 4px, transparent 4px 8px); }
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .act { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; box-sizing: border-box; border-radius: 999px;
           font-size: 12px; font-weight: 500; color: var(--primary-text-color); border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .act ha-icon { --mdc-icon-size: 16px; color: currentColor; }
    .act:hover { background: color-mix(in srgb, var(--primary-color) 8%, transparent); }
    .act:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .om { position: absolute; top: -6px; bottom: -6px; width: 2px; margin-left: -1px; background: var(--tk-order); border-radius: 1px; }
    .dz { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--tk-order) 22%, transparent) 0 6px, transparent 6px 12px); }
    .rls { position: relative; height: 32px; margin-top: 6px; font-size: 11px; line-height: 1.3; }
    .rl { position: absolute; white-space: nowrap; color: var(--secondary-text-color); }
    .rl.first { left: 0; font-weight: 500; color: var(--primary-text-color); }
    .rl.last { right: 0; text-align: right; }
    .rl.ord { transform: translateX(-50%); text-align: center; font-weight: 500; color: var(--tk-order); }
    .rl.ord.start { left: 0 !important; transform: none; text-align: left; }
    .rl.ord.end { left: auto !important; right: 0; transform: none; text-align: right; }
    .dl { font-size: 11px; color: var(--secondary-text-color); }
    .tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
    .xt { all: unset; cursor: pointer; min-width: 0; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px; box-sizing: border-box;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .xt:not([data-id]) { cursor: default; }
    .xh { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--c); }
    .xh svg { flex: none; width: 15px; height: 15px; }
    .xl { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .xv { font-size: 18px; font-weight: 500; line-height: 1.15; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .xv small { font-size: 12px; font-weight: 400; color: var(--secondary-text-color); margin-left: 3px; }
    .xs { font-size: 12px; color: var(--secondary-text-color); }
    .bx .rh { margin-bottom: 6px; }
    .bt, .vl { all: unset; cursor: pointer; display: grid; grid-template-columns: 14px minmax(0, auto) 1fr auto; align-items: center; gap: 4px 10px; width: 100%;
               box-sizing: border-box; padding: 6px 0; border-top: 1px solid var(--divider-color, rgba(127,127,127,.15)); min-width: 0; }
    .bt:first-of-type { border-top: 0; }
    .bt:focus-visible, .vl:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .bg { position: relative; width: 12px; height: 22px; border-radius: 5px 5px 3px 3px; box-sizing: border-box; overflow: hidden;
          border: 1.5px solid color-mix(in srgb, var(--secondary-text-color) 60%, transparent); display: flex; align-items: flex-end; }
    .bg > span { display: block; width: 100%; background: var(--tk-propane); }
    .r-empty .bg > span { background: var(--rc-alert); }
    .bn { font-size: 14px; font-weight: 500; white-space: nowrap; }
    .br { justify-self: start; font-size: 11px; font-weight: 500; line-height: 16px; padding: 1px 8px; border-radius: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
          color: color-mix(in srgb, var(--k, var(--rc-idle)) 55%, var(--primary-text-color)); background: color-mix(in srgb, var(--k, var(--rc-idle)) 16%, transparent); }
    .r-service { --k: #2f9e44; } .r-empty { --k: var(--rc-alert); } .r-spare { --k: #1c7ed6; }
    .bk { font-size: 13px; color: var(--secondary-text-color); white-space: nowrap; }
    .vl { grid-template-columns: 14px auto 1fr; font-size: 13px; }
    .vd { width: 10px; height: 10px; margin-left: 1px; border-radius: 50%; background: #2f9e44; box-shadow: 0 0 0 2px color-mix(in srgb, #2f9e44 25%, transparent); }
    .vl.on .vd { background: #e03131; box-shadow: 0 0 0 2px color-mix(in srgb, #e03131 25%, transparent); }
    .vs { justify-self: end; text-align: right; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .vl.on .vs { color: color-mix(in srgb, #e03131 60%, var(--primary-text-color)); font-weight: 500; }
    .hbs { display: flex; align-items: flex-end; gap: 2px; height: 52px; }
    .hb { flex: 1 1 0; min-width: 2px; border-radius: 2px; background: color-mix(in srgb, var(--f) 70%, transparent); }
    .hb.rf { height: 52px; background: repeating-linear-gradient(0deg, color-mix(in srgb, #2f9e44 45%, transparent) 0 4px, transparent 4px 8px); }
    @container (max-width: 340px) {
      .big b { font-size: 32px; }
      .big .of { margin-left: 0; width: 100%; }
      .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tiles > :nth-child(3) { grid-column: 1 / -1; }
      .bt { grid-template-columns: 14px minmax(0, 1fr) auto; } .bt .bk { grid-column: 2 / -1; }
    }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the boiler room's wall, the tank at the right,
       a 10 px concrete strip at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: #efe9df;
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: #2c3034; --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #9aa1a9; box-shadow: inset 0 2px 0 #b5bbc2; }
    .banner.night .ground { background: #1f2329; box-shadow: inset 0 2px 0 #3a4048; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see tkPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the wall. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the room is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .62; } .banner .room .win, .banner .subt .sq { display: none; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner .ringb { position: absolute; inset: 0; }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const tkSchema = (booleans) => (lang) => [
  { name: "entity", selector: { entity: { domain: "sensor" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  {
    name: "tank_type",
    selector: {
      select: {
        mode: "dropdown",
        options: [{ value: "", label: rcT(TK_I18N, lang, "ed_type_auto") }, ...TK_TYPES.map((value) => ({ value, label: rcT(TK_I18N, lang, `type_${value}`) }))],
      },
    },
  },
  { name: "capacity", selector: { number: { min: 10, max: 100000, step: 10, mode: "box" } } },
  { name: "height", selector: { number: { min: 10, max: 1000, step: 1, mode: "box", unit_of_measurement: "cm" } } },
  { name: "reorder_level", selector: { number: { min: 0, max: 90, step: 5, mode: "box", unit_of_measurement: "%" } } },
  { name: "delivery_days", selector: { number: { min: 0, max: 60, step: 1, mode: "box" } } },
  { name: "consumption", selector: { entity: { domain: "sensor" } } },
  { name: "days_left", selector: { entity: { domain: "sensor" } } },
  { name: "bottles", selector: { entity: { domain: "sensor", multiple: true } } },
  { name: "bottle_size", selector: { number: { min: 1, max: 100, step: 0.5, mode: "box", unit_of_measurement: "kg" } } },
  { name: "tare", selector: { number: { min: 0, max: 100, step: 0.1, mode: "box", unit_of_measurement: "kg" } } },
  { name: "changeover", selector: { entity: { domain: ["binary_sensor", "sensor", "input_boolean", "switch"] } } },
  { name: "water_meter", selector: { entity: { domain: "sensor", device_class: "water" } } },
  { name: "last_emptied", selector: { entity: { domain: ["input_datetime", "input_button", "button", "sensor"] } } },
  { name: "book_action", selector: { entity: { domain: "script" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(TK_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(TK_I18N, lang, "language"),
];

const TK_HELPERS = ["entity", "title", "capacity", "height", "reorder_level", "delivery_days", "consumption", "days_left", "bottles", "bottle_size", "tare", "changeover", "water_meter", "last_emptied", "book_action", "zoom", "language"];

const TankCardEditor = rcEditor({
  card: TankCard,
  helpers: TK_HELPERS,
  schema: tkSchema(["show_title", "show_subtitle", "illustration", "show_history", "animations"]),
});

rcRegister(TankCard, TankCardEditor, "Tank Card", "A tank's level, illustrated: the days left, the date to order by, the use and the last 30 days");

// ── Mini card ────────────────────────────────────────────────────────────────
// The tank on two lines: a ring with the level as the badge, the title and the state, then the quantity and the days
// left as chips; the zoom button opens the full card in place.
class TankMiniCard extends rcMini(
  TankCard,
  "tank-mini-card",
  `
    .mini > .badge { position: relative; background: none; }
    .ringb { width: 40px; height: 40px; }
    .mini > .badge .ringb { position: absolute; inset: 0; pointer-events: none; }
    .banner .ringb.sp { inset: -2px; width: 44px; height: 44px; }
    .banner .ringb.sp .rt { stroke: rgba(13,42,69,.12); }
    .banner.night .ringb.sp .rt { stroke: rgba(255,255,255,.14); }
    ha-card.tsp.lvl-ok .banner { --ic: var(--tk-septic); }
    /* As on the board, the title's line may run over the house's wall and the sky, left of the tank's first lid: room
       for "Book now" beside the title. */
    ha-card.tsp > .banner .head { padding-right: calc(var(--sw) * .75); }
  `,
) {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.type, m.share, m.daysLeft, night, this._dark()])) return;
    const status = this._t(`st_${m.state === "none" ? "offline" : m.state}`);
    const chip = (text) => `<button class="r" data-id="${rcEsc(m.id || "")}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    const chips = m.none
      ? chip(this._t("no_tank"))
      : m.state === "offline" || m.state === "no_emptied"
        ? ""
        : [chip(`${this._qty(m.volume, m.type)} · ${this._pct(m)}`), m.daysLeft != null && chip(this._left(m))].filter(Boolean).join("");
    // The ring around the badge: the level (no arc at 0 %: a round cap alone would draw a dot).
    const pct = m.share == null ? 0 : m.share * 100;
    const L = 2 * Math.PI * 17;
    // A septic tank: its level and the days to emptying as a short line ("68 % · 84 days", room for the pill on the
    // title's line), the ring just outside the badge in
    // the tank's brown.
    const sp = m.type === "septic" && !m.none && m.state !== "offline" && m.state !== "no_emptied";
    const days = sp && m.daysLeft != null ? ` · ${new Intl.NumberFormat(this._lang(), { style: "unit", unit: "day", unitDisplay: "long", maximumFractionDigits: 0 }).format(Math.round(m.daysLeft))}` : "";
    const spSub = sp && this._config.show_subtitle !== false ? `<div class="subt">${rcEsc(`${this._pct(m)}${days}`)}</div>` : "";
    const L2 = 2 * Math.PI * 20;
    const spRing = `<svg class="ringb sp" viewBox="0 0 44 44" aria-hidden="true"><circle class="rt" cx="22" cy="22" r="20" fill="none" stroke-width="3"/>${pct > 0 ? `<circle cx="22" cy="22" r="20" fill="none" stroke="var(--tk-septic)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${((L2 * pct) / 100).toFixed(1)} 999" transform="rotate(-90 22 22)"/>` : ""}</svg>`;
    const ring = sp ? spRing : `<svg class="ringb" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="color-mix(in srgb, var(--c) 18%, transparent)" stroke-width="4"/>${pct > 0 ? `<circle cx="20" cy="20" r="17" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${((L * pct) / 100).toFixed(1)} 999" transform="rotate(-90 20 20)"/>` : ""}</svg>`;
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header, the ring around its badge.
    const banner = c.illustration !== false;
    if (banner)
      this.shadowRoot.innerHTML = `<style>${RC_BASE_STYLES}${this.constructor.styles}</style>
      <ha-card class="lvl-${m.state} bn${sp ? " tsp" : ""}${this._dark() ? " dk" : ""}">${this._banner(m, sp ? spSub : chips ? `<div class="rs">${chips}</div>` : "", ring, m.none ? "" : status)}</ha-card>`;
    else this._paintMini({ level: m.state, icon: TK_ICONS[m.type], status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "", ring, bindChips: false, title: m.name });
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) if (el.dataset.id) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const TankMiniCardEditor = rcEditor({
  card: TankMiniCard,
  helpers: TK_HELPERS,
  schema: tkSchema(["show_title", "show_subtitle", "illustration", "show_history", "animations", "zoom"]),
});

rcRegister(TankMiniCard, TankMiniCardEditor, "Tank Mini Card", "The tank on two lines: the level as a ring, the quantity and the days left, with a zoom to the full card");
