import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, midnight } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 10, 22, 15, 30).getTime();
const tk = load({ now: NOW });
const { cards } = tk;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));

// A card whose shadow root answers every selector with nodes recording their click listeners; the level's history
// fetched (callWS) before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card._nodes = nodes;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  await settle();
  return card;
};
const OIL = { entity: "sensor.oilfox_fill_level", capacity: 3000 };

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["tank-card", "tank-mini-card"]) {
    assert.ok(tk.customElements.get(tag), tag);
    assert.ok(tk.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(tk.window.customCards.map((c) => c.type)), ["tank-card", "tank-mini-card"]);
});

test("the level, whatever the unit: %, a volume, a mass, a distance from the top", () => {
  const o = { capacity: 2000, height: 200 };
  assert.equal(tk.tkShare(46, "%", o), 0.46);
  assert.equal(tk.tkShare(1000, "L", o), 0.5);
  assert.equal(tk.tkShare(1.5, "m³", o), 0.75);
  assert.equal(tk.tkShare(500, "kg", o), 0.25);
  assert.equal(tk.tkShare(1, "t", o), 0.5);
  assert.equal(tk.tkShare(50, "cm", o), 0.75, "50 cm of air in a 200 cm tank");
  assert.equal(tk.tkShare(150, "%", o), 1, "clamped");
  assert.equal(tk.tkShare(50, "cm", { capacity: 2000 }), null, "a distance needs the height");
  assert.equal(tk.tkShare(50, "dB", o), null);
});

test("the type: configured, else from the name, the platform and the unit", () => {
  const h = makeHass({ now: NOW });
  assert.equal(tk.tkType(h, "sensor.oilfox_fill_level"), "oil");
  assert.equal(tk.tkType(h, "sensor.propane_tank_level"), "propane");
  assert.equal(tk.tkType(h, "sensor.pellet_silo_weight"), "pellets", "a mass is pellets");
  assert.equal(tk.tkType(h, "sensor.rain_tank_distance"), "water");
  assert.equal(tk.tkType(h, "sensor.oilfox_fill_level", "water"), "water");
  assert.deepEqual(json(cards["tank-card"].getStubConfig(h)), { entity: "sensor.oilfox_fill_level" });
});

test("detection: a gas meter is no propane tank, and only a tank's units count", () => {
  const h = makeHass({ now: NOW });
  const add = (id, state, attrs) => (h.states[id] = { entity_id: id, state, attributes: attrs });
  add("sensor.gas_tank_level", "40", { unit_of_measurement: "%", friendly_name: "Gas tank level" });
  assert.equal(tk.tkType(h, "sensor.gas_tank_level"), "oil", "\"gas\" alone is not propane");
  add("sensor.lpg_tank_level", "40", { unit_of_measurement: "%", friendly_name: "LPG tank level" });
  assert.equal(tk.tkType(h, "sensor.lpg_tank_level"), "propane");
  add("sensor.tank_light_level", "300", { unit_of_measurement: "lm", friendly_name: "Tank light level" });
  add("sensor.tank_dose_level", "5", { unit_of_measurement: "mL", friendly_name: "Tank dose level" });
  const ids = tk.tkSources(h);
  assert.ok(!ids.includes("sensor.tank_light_level"), "lm");
  assert.ok(!ids.includes("sensor.tank_dose_level"), "mL");
  assert.ok(ids.includes("sensor.lpg_tank_level"));
});

test("plurals: the Slovenian dual, and a label around its number whatever its side", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("tank-card", { ...OIL, language: "sl" }, hass);
  assert.equal(card._tn("days", 2), "Ostajata 2 dneva");
  assert.equal(card._tn("days", 3), "Ostajajo 3 dnevi");
  assert.equal(card._tn("days", 102), "Ostajata 102 dneva");
  assert.equal(card._tn("days", 1500, { n: "1.500" }), "Ostaja 1.500 dni", "a formatted number");
  const es = await make("tank-card", { ...OIL, language: "es" }, hass);
  const html = es._big({ ...es._items, daysLeft: 41 });
  assert.match(html, /<span>Quedan<\/span><b>41<\/b><span>días<\/span>/);
});

test("the use: each day's fall, a rise is a refill; the average without the refills", () => {
  const rows = [100, 90, 80, 95, 85, 75].map((mean, i) => ({ start: i, mean }));
  const days = tk.tkDays(rows, (v) => v * 10, 1000);
  assert.deepEqual(
    json(days.map((d) => [d.use, d.refill])),
    [
      [100, false],
      [100, false],
      [0, true],
      [100, false],
      [100, false],
    ],
  );
  assert.equal(tk.tkAverage(days, 14), 100);
  assert.equal(tk.tkAverage(days.slice(0, 2), 14), null, "fewer than 3 days");
});

test("full card: the days left, the runway with the date to order by, the tiles and the last 30 days", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("tank-card", OIL, hass);
  const m = card._items;
  assert.equal(hass.ws[0].type, "recorder/statistics_during_period");
  assert.equal(hass.ws[0].period, "day");
  assert.equal(m.type, "oil");
  assert.equal(Math.round(m.volume), 1479);
  assert.equal(Math.round(m.use), 36);
  assert.equal(Math.round(m.daysLeft), 41);
  assert.equal(Math.round(m.orderDays), 20, "the reorder level (25 %) comes before the delivery deadline");
  assert.equal(m.state, "ok");
  assert.equal(m.days.length, 30);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner t-\w+"/);
  assert.match(html, /<span class="bpt">Good<\/span>/);
  assert.match(html, /<div class="title">Heating oil<\/div>/);
  assert.match(html, /<div class="subt"><span class="sq">1,479 L · <\/span>41 days left<\/div>/);
  assert.match(html, /<b>41<\/b><span>days left<\/span><span class="of">1,479 L of 3,000 L<\/span>/);
  assert.match(html, /class="om" style="left:4\d\.\d%"/);
  assert.match(html, /class="dz"/);
  assert.match(html, /<div class="dl">delivery 7 d<\/div>/);
  assert.match(html, /<span class="xl">Order by<\/span>/);
  assert.match(html, /in 20 d/);
  assert.equal((html.match(/class="hb"/g) || []).length, 29);
  assert.equal((html.match(/class="hb rf"/g) || []).length, 1, "the refill");
  assert.match(html, /<span class="xv">49<small>%<\/small><\/span>/);
});

test("states: order soon, order now, almost empty; rainwater runs low; offline; no tank", async () => {
  const soon = await make("tank-card", OIL, makeHass({ now: NOW, level: 30 }));
  assert.equal(soon._items.state, "order_soon");
  const now = await make("tank-card", OIL, makeHass({ now: NOW, level: 22 }));
  assert.equal(now._items.state, "order_now");
  const empty = await make("tank-card", OIL, makeHass({ now: NOW, level: 3 }));
  assert.equal(empty._items.state, "empty");
  const rain = await make("tank-card", { entity: "sensor.rain_tank_distance", height: 160 });
  assert.equal(rain._items.type, "water");
  assert.equal(rain._items.state, "low", "150 cm of air in a 160 cm tank");
  assert.equal(rain._items.orderDays, null, "no order for rainwater");
  const h = makeHass({ now: NOW });
  h.states["sensor.oilfox_fill_level"].state = "unavailable";
  const off = await make("tank-card", OIL, h);
  assert.equal(off._items.state, "offline");
  const none = await make("tank-card", {}, { ...makeHass({ now: NOW, ws: false }), entities: {}, states: {} });
  assert.equal(none._items.state, "none");
  assert.match(none.shadowRoot.innerHTML, /No tank level sensor found/);
});

test("the use and the days left from sensors win over the history", async () => {
  const card = await make("tank-card", { ...OIL, consumption: "sensor.oil_daily_use", days_left: "sensor.oilfox_days_reach" });
  assert.equal(card._items.use, 20);
  assert.equal(card._items.daysLeft, 50);
});

test("pellets in tonnes, no history: the level instead of the days left", async () => {
  const card = await make("tank-card", { entity: "sensor.pellet_silo_weight" });
  const m = card._items;
  assert.equal(m.type, "pellets");
  assert.equal(m.daysLeft, null);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<div class="title">Pellet silo<\/div>/);
  assert.match(html, /<b>37 %<\/b><span>Level<\/span><span class="of">1\.1 t of 3\.0 t<\/span>/);
  assert.match(html, /Not enough history yet/);
});

test("the numbers open the sensor's details", async () => {
  const card = await make("tank-card", OIL);
  const events = [];
  card.dispatchEvent = (e) => events.push(e.detail?.entityId);
  const buttons = [{ dataset: { id: "sensor.oilfox_fill_level" }, addEventListener(_t, fn) { this.fn = fn; } }];
  card.shadowRoot.querySelectorAll = (s) => (s === "[data-id]" ? buttons : []);
  card._bindAfter(card.shadowRoot);
  buttons[0].fn();
  assert.deepEqual(events, ["sensor.oilfox_fill_level"]);
});

test("mini card: the ring, the chips, and the zoom to the full card", async () => {
  const card = await make("tank-mini-card", OIL);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-ok bn">/);
  assert.match(html, /class="ringb"/);
  assert.match(html, /1,479 L · 49 %/);
  assert.match(html, /41 days left/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="box rw"/);
});

test("mini card: illustration false is plain collapsed and zoomed, true or omitted keeps the banner", async () => {
  for (const extra of [{}, { illustration: true }]) {
    const c = await make("tank-mini-card", { ...OIL, ...extra });
    assert.match(c.shadowRoot.innerHTML, /class="banner/, JSON.stringify(extra));
  }
  const card = await make("tank-mini-card", { ...OIL, ...{ illustration: false } });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/, "no banner collapsed");
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<span class="st" title="Good">/);
  assert.match(html, /<div class="badge" title="Good"><svg class="ringb"/, "the ring around the badge");
  assert.match(html, /<div class="title">Heating oil<\/div>/, "the tank's name, as on the banner");
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="banner/, "no banner zoomed");
  assert.match(card.shadowRoot.innerHTML, /class="box rw"/);
});

test("the dark theme darkens the room", async () => {
  const card = await make("tank-card", OIL, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-ok dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner t-\w+ night"/);
});

test("translations: every language has every English key, plural forms included", () => {
  const en = Object.keys(tk.TK_I18N.en);
  for (const [lang, table] of Object.entries(tk.TK_I18N)) assert.deepEqual(en.filter((k) => !(k in table)), [], lang);
  assert.equal(Object.keys(tk.TK_I18N).length, 22);
});

test("the editor sets its schema and labels again once the language's translations are in", () => {
  // Until its file has loaded, a language is an empty table reading the English texts (scripts/i18n-split.mjs).
  const tables = [tk.TK_I18N, tk.RC_I18N];
  const saved = tables.map((t) => ({ ...t.fr }));
  const label = (lang) => tables[0][lang].ed_language ?? tables[1][lang].ed_language;
  const fr = saved[0].ed_language ?? saved[1].ed_language;
  for (const t of tables) {
    for (const k of Object.keys(t.fr)) delete t.fr[k];
    Object.setPrototypeOf(t.fr, t.en);
  }
  try {
    const ed = new (tk.customElements.get("tank-card-editor"))();
    const config = { type: "custom:tank-card", language: "fr" };
    ed.setConfig(config);
    ed.hass = makeHass({ now: NOW });
    const form = ed.children[0];
    const [schema, computeLabel] = [form.schema, form.computeLabel];
    assert.equal(computeLabel({ name: "language" }), label("en"));
    tables.forEach((t, i) => {
      Object.assign(t.fr, saved[i]);
    });
    // The redraw the translations loader asks for once the file is in: the same config again.
    ed.setConfig(config);
    assert.notEqual(form.schema, schema);
    assert.notEqual(form.computeLabel, computeLabel);
    assert.notEqual(fr, label("en"));
    assert.equal(form.computeLabel({ name: "language" }), fr);
    // Nothing new: the form keeps its schema.
    const again = form.schema;
    ed.setConfig(config);
    assert.equal(form.schema, again);
  } finally {
    tables.forEach((t, i) => {
      Object.setPrototypeOf(t.fr, Object.prototype);
      Object.assign(t.fr, saved[i]);
    });
  }
});

test("charter: no filled button, reading tiles with a 10 px radius", async () => {
  const card = await make("tank-card", OIL);
  const css = card.shadowRoot.innerHTML;
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  // The big reading opens its entity: plain text, no face.
  assert.ok(rule(".big"));
  assert.doesNotMatch(rule(".big"), /background/);
  assert.match(rule(".xt"), /border-radius: 10px/);
});

test("the editor writes only what differs from the defaults", () => {
  const ed = new (tk.customElements.get("tank-card-editor"))();
  ed.setConfig({ type: "custom:tank-card" });
  ed.hass = makeHass({ now: NOW });
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["entity", "tank_type", "capacity", "height", "reorder_level", "delivery_days", "consumption", "days_left", "show_history", "language"]) assert.ok(names.includes(n), n);
  let out;
  ed.dispatchEvent = (e) => (out = e.detail.config);
  form.listeners["value-changed"]({ detail: { value: { type: "custom:tank-card", reorder_level: 25, delivery_days: 7, tank_type: "", entity: "sensor.oilfox_fill_level" } } });
  assert.deepEqual(json(out), { type: "custom:tank-card", entity: "sensor.oilfox_fill_level" });
  assert.ok(midnight(NOW) < NOW);
});

// Gas bottles: two 13 kg bottles in %, the changeover valve as a binary sensor.
const bottlesHass = ({ first = "30", second = "100", valve = "off" } = {}) =>
  makeHass({
    now: NOW,
    ws: false,
    states: {
      "sensor.bottle_1": { entity_id: "sensor.bottle_1", state: first, attributes: { unit_of_measurement: "%" } },
      "sensor.bottle_2": { entity_id: "sensor.bottle_2", state: second, attributes: { unit_of_measurement: "%" } },
      "binary_sensor.changeover": { entity_id: "binary_sensor.changeover", state: valve, attributes: {} },
      "sensor.gas_use": { entity_id: "sensor.gas_use", state: "0.4", attributes: { unit_of_measurement: "kg" } },
    },
  });
const BOTTLES = { bottles: ["sensor.bottle_1", "sensor.bottle_2"], changeover: "binary_sensor.changeover", consumption: "sensor.gas_use" };

test("gas bottles: the gas left in kg, the bottle in service and the spare, the day to swap", async () => {
  const card = await make("tank-card", BOTTLES, bottlesHass());
  const m = card._collect();
  assert.equal(m.type, "bottles");
  assert.equal(m.state, "ok");
  assert.equal(Math.round(m.volume * 10) / 10, 16.9, "3.9 kg + 13 kg");
  assert.deepEqual(json(m.bottles.map((b) => b.role)), ["service", "spare"]);
  assert.equal(Math.round(m.swapDays), 10, "3.9 kg at 0.4 kg a day");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Gas bottles/);
  assert.match(html, /Bottle 1<\/span><span class="br">In service/);
  assert.match(html, /Bottle 2<\/span><span class="br">Spare/);
  assert.match(html, /On the first bottle/);
  assert.match(html, /Swap by/);
});

test("gas bottles: the valve on the spare asks to swap the empty bottle", async () => {
  const card = await make("tank-card", BOTTLES, bottlesHass({ first: "0", second: "80", valve: "on" }));
  const m = card._collect();
  assert.equal(m.state, "swap");
  assert.deepEqual(json(m.bottles.map((b) => b.role)), ["empty", "service"]);
  assert.equal(m.swapDays, null, "no spare left: the empty day instead");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Swap a bottle/);
  assert.match(html, /vl on/);
  assert.match(html, /On the spare: swap the empty bottle/);
});

test("gas bottles: a scale's weight less the empty bottle, and every bottle empty", async () => {
  const h = bottlesHass();
  h.states["sensor.bottle_1"] = { entity_id: "sensor.bottle_1", state: "20.5", attributes: { unit_of_measurement: "kg" } };
  const card = await make("tank-card", { ...BOTTLES, bottles: ["sensor.bottle_1"], changeover: undefined, tare: 14.5, bottle_size: 13 }, h);
  assert.equal(card._collect().volume, 6, "20.5 kg on the scale, 14.5 kg empty");
  const empty = await make("tank-card", BOTTLES, bottlesHass({ first: "2", second: "1", valve: "on" }));
  assert.equal(empty._collect().state, "empty");
});

test("gas bottles: a bottle that does not answer is left out, and a new second bottle fetches the history again", async () => {
  const h = bottlesHass();
  h.states["sensor.bottle_2"] = { entity_id: "sensor.bottle_2", state: "unavailable", attributes: { unit_of_measurement: "%" } };
  const card = await make("tank-card", BOTTLES, h);
  const m = card._collect();
  assert.equal(m.state, "ok");
  assert.equal(Math.round(m.volume * 10) / 10, 3.9, "the first bottle alone");
  assert.deepEqual(json(m.bottles.map((b) => b.role)), ["service", "offline"]);
  assert.match(card.shadowRoot.innerHTML, /Bottle 2<\/span><span class="br">Unavailable/);
  const calls = [];
  const w = bottlesHass();
  w.callWS = async (msg) => {
    calls.push(msg.statistic_ids);
    return {};
  };
  const two = await make("tank-card", { ...BOTTLES, bottles: ["sensor.bottle_1"] }, w);
  two.setConfig({ type: "custom:tank-card", ...BOTTLES });
  two.hass = w;
  await settle();
  assert.deepEqual(json(calls.at(-1)), ["sensor.bottle_1", "sensor.bottle_2"]);
});

// ── Septic tank ──────────────────────────────────────────────────────────────
// A septic tank read from the house's water meter: 300 L a day into it, the garden tap's 40 L a day left out, emptied 9
// days ago (an input_datetime).
const SEPTIC = { tank_type: "septic", water_meter: "sensor.water_meter", exclude: ["sensor.garden_tap"], last_emptied: "input_datetime.septic_emptied", capacity: 3000, book_action: "script.book_septic" };
const septicHass = ({ emptiedDaysAgo = 9, perDay = 340, garden = 40, emptied = true } = {}) => {
  const hass = makeHass({ now: NOW });
  const since = midnight(NOW, -emptiedDaysAgo);
  hass.states["sensor.water_meter"] = { entity_id: "sensor.water_meter", state: "1234.5", attributes: { unit_of_measurement: "m³", device_class: "water", state_class: "total_increasing", friendly_name: "Water meter" } };
  hass.states["sensor.garden_tap"] = { entity_id: "sensor.garden_tap", state: "88.1", attributes: { unit_of_measurement: "m³", device_class: "water" } };
  if (emptied) {
    const d = new Date(since);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    hass.states["input_datetime.septic_emptied"] = { entity_id: "input_datetime.septic_emptied", state: key, attributes: { has_date: true, has_time: false } };
  }
  hass.states["script.book_septic"] = { entity_id: "script.book_septic", state: "off", attributes: {} };
  hass.callWS = async (msg) => {
    hass.ws.push(msg);
    if (msg.type !== "recorder/statistics_during_period") return null;
    const start = Date.parse(msg.start_time);
    const rows = (v) => {
      const out = [];
      for (let t = midnight(start); t < NOW; t = midnight(t, 1)) out.push({ start: t, end: midnight(t, 1), change: v });
      return out;
    };
    return { "sensor.water_meter": rows(perDay), "sensor.garden_tap": rows(garden) };
  };
  return hass;
};

test("septic: the type from the name, the days in Home Assistant's zone, the water in a day less the garden tap", () => {
  const h = makeHass({ now: NOW });
  h.states["sensor.septic_tank_level"] = { entity_id: "sensor.septic_tank_level", state: "40", attributes: { unit_of_measurement: "%", friendly_name: "Septic tank water level" } };
  assert.equal(tk.tkType(h, "sensor.septic_tank_level"), "septic", "a septic tank, not rainwater");
  assert.equal(new Date(tk.tkMidnight("2026-03-18", "Europe/Paris")).toISOString(), "2026-03-17T23:00:00.000Z");
  assert.equal(new Date(tk.tkMidnight("2026-07-01", "Pacific/Auckland")).toISOString(), "2026-06-30T12:00:00.000Z");
  assert.equal(tk.tkDayKey(Date.UTC(2026, 2, 17, 23, 30), "Europe/Paris"), "2026-03-18");
  const t0 = Date.UTC(2026, 10, 1);
  const days = tk.tkInflowDays({ a: [{ start: t0, change: 300 }, { start: t0 + 864e5, change: 280 }], b: [{ start: t0, change: 40 }, { start: t0 + 864e5, change: 400 }] }, "a", ["b"], t0 + 864e5);
  assert.deepEqual(json(days.map((d) => [d.use, d.refill, d.after])), [[260, false, false], [0, true, true]], "never below 0; the emptying day marked");
  const fill = tk.tkFillDays([{ mean: 10 }, { mean: 14 }, { mean: 2 }], (v) => v * 100, 3000);
  assert.deepEqual(json(fill.map((d) => [d.use, d.refill])), [[400, false], [0, true]], "a rise is the water in, a big fall an emptying");
  assert.equal(tk.tkEmptiedAt(h, "2026-03-18", "Europe/Paris"), tk.tkMidnight("2026-03-18", "Europe/Paris"), "a date in the config");
  assert.equal(tk.tkEmptiedAt(h, "input_datetime.missing", undefined), null);
});

test("septic: from the water meter — the level since it was emptied, the days to emptying, the runway to full and its buttons", async () => {
  const hass = septicHass();
  const card = await make("tank-card", { ...SEPTIC, capacity: 3300 }, hass);
  const req = hass.ws.find((m) => m.type === "recorder/statistics_during_period");
  assert.deepEqual(json(req.statistic_ids), ["sensor.water_meter", "sensor.garden_tap"]);
  assert.deepEqual(json(req.types), ["change"]);
  assert.deepEqual(json(req.units), { volume: "L" });
  const m = card._items;
  assert.equal(m.type, "septic");
  assert.equal(Math.round(m.volume), 10 * 300, "the emptying day and the nine after it, 300 L each");
  assert.equal(Math.round(m.use), 300);
  assert.equal(Math.round(m.daysLeft), 1, "(3300 − 3000) / 300");
  assert.equal(m.state, "book_now");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<div class="title">Septic tank<\/div>/);
  assert.match(html, /<span class="bpt">Book now<\/span>/);
  assert.match(html, /days? to emptying/);
  assert.match(html, /Runway to full/);
  assert.match(html, /Into the tank · 30 days/);
  assert.match(html, /<span class="xl">Inflow<\/span>/);
  assert.match(html, /<span class="xl">Emptied<\/span>/);
  assert.match(html, /estimated/);
  assert.match(html, /9 days ago/);
  assert.match(html, /from the water meter/);
  assert.match(html, /class="sz" style="left:([\d.]+)%;right:0"><\/span><span class="sm" style="left:\1%"/, "the delay hatched from the Book by mark to full");
  assert.match(html, /Hatched: the 7 days the emptying company needs/);
  assert.match(html, /fills ≈ 300 L\/day/);
  assert.match(html, /<div class="subt">3,000 of 3,300 L<\/div>/);
  assert.match(html, /class="full high"/, "nearly full: the dashed line turns red");
  assert.match(html, /data-act="emptied"/);
  assert.match(html, /data-act="book"/);
  // The buttons: the helper set to today, the script run.
  const buttons = ["emptied", "book"].map((act) => ({ dataset: { act }, addEventListener(_t, fn) { this.fn = fn; } }));
  card.shadowRoot.querySelectorAll = (s) => (s === ".act[data-act]" ? buttons : []);
  card._bindAfter(card.shadowRoot);
  for (const b of buttons) b.fn();
  const d = new Date(NOW);
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  assert.deepEqual(json(hass.calls), [
    ["input_datetime", "set_datetime", { entity_id: "input_datetime.septic_emptied", date: today }],
    ["script", "turn_on", { entity_id: "script.book_septic" }],
  ]);
});

test("septic: good with room left, no emptying date set, a level sensor's rises, escaped names", async () => {
  const good = await make("tank-card", { ...SEPTIC, capacity: 30000 }, septicHass({ emptiedDaysAgo: 3 }));
  assert.equal(good._items.state, "ok");
  assert.match(good.shadowRoot.innerHTML, /class="full"/);
  const none = await make("tank-card", SEPTIC, septicHass({ emptied: false }));
  assert.equal(none._items.state, "no_emptied");
  assert.match(none.shadowRoot.innerHTML, /Set when the tank was last emptied/);
  const h = makeHass({ now: NOW });
  h.states["sensor.septic_level"] = { entity_id: "sensor.septic_level", state: "50", attributes: { unit_of_measurement: "%", friendly_name: "Septic level" } };
  const lvl = await make("tank-card", { entity: "sensor.septic_level", tank_type: "septic", capacity: 3000, title: '<img src=x onerror="1">' }, h);
  assert.equal(lvl._items.type, "septic");
  assert.equal(Math.round(lvl._items.volume), 1500);
  assert.doesNotMatch(lvl.shadowRoot.innerHTML, /<img src=x/);
  assert.match(lvl.shadowRoot.innerHTML, /&lt;img src=x/);
});

test("septic: mini card — the level as a ring and the days to emptying", async () => {
  const card = await make("tank-mini-card", SEPTIC, septicHass({ emptiedDaysAgo: 3 }));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="ringb sp"/);
  assert.match(html, /class="subt">40\s%\s·\s6\sdays/);
});
