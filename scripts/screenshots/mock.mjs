// The mock home of the screenshots and animations: a heating oil tank (OilFox, a level in %), a pellet silo weighed in
// kg, a Mopeka propane tank and a rainwater tank with a distance sensor, and the recorder's daily statistics of each level
// over 31 days (a steady use, one refill). The clock is fixed, so that a capture only changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-11-22T00:00:00Z" });

const NOW = new Date(2026, 10, 22, 15, 30).getTime();
const day = (offset) => new Date(2026, 10, 22 + offset).getTime();

// `scene`: oil (good), oil_soon (order soon), pellets (order now), propane, water (rainwater, filled by the rain),
// empty, history (no history yet: the level instead of the days left).
const SCENES = {
  oil: { id: "sensor.oilfox_fill_level", unit: "%", name: "OilFox Fill level", platform: "oilfox", capacity: 3000, start: 900, refill: 10, to: 2200, use: 36 },
  oil_soon: { id: "sensor.oilfox_fill_level", unit: "%", name: "OilFox Fill level", platform: "oilfox", capacity: 3000, start: 1950, use: 36 },
  pellets: { id: "sensor.pellet_silo_weight", unit: "kg", name: "Pellet silo weight", platform: "esphome", capacity: 3500, start: 1900, use: 42 },
  propane: { id: "sensor.propane_tank_level", unit: "%", name: "Propane tank level", platform: "mopeka", capacity: 500, start: 420, use: 4.5 },
  water: { id: "sensor.rain_tank_distance", unit: "cm", name: "Rain tank distance", platform: "esphome", capacity: 5000, height: 200, start: 2600, refill: 18, to: 4100, use: 95 },
  empty: { id: "sensor.oilfox_fill_level", unit: "%", name: "OilFox Fill level", platform: "oilfox", capacity: 3000, start: 1150, use: 36 },
  history: { id: "sensor.oilfox_fill_level", unit: "%", name: "OilFox Fill level", platform: "oilfox", capacity: 3000, start: 1380, use: 0, noHistory: true },
};

// The volume of each of the last 31 days, oldest first; a little noise, the same at every run.
const series = (v) => {
  const out = [];
  let q = v.start;
  for (let i = 0; i <= 30; i++) {
    if (i === v.refill) q = v.to;
    else if (i) q -= v.use * (1 + 0.15 * Math.sin(i * 1.7));
    out.push(Math.max(0, q));
  }
  return out;
};
// A volume as the sensor reads it.
const reading = (v, q) => (v.unit === "%" ? (q / v.capacity) * 100 : v.unit === "cm" ? v.height * (1 - q / v.capacity) : q);

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return msg.type === "recorder/statistics_during_period" ? (this.__ws?.stats ?? null) : null;
  };
})();`;

// Gas bottles: two 13 kg butane bottles on a changeover valve, read in % (Mopeka sensors), 0.32 kg of gas a day.
// bottles — the first bottle in service at 30 %, the spare full; bottles_swap — the first ran out on the 25th day, the
// valve switched to the spare (its indicator red), which already gave some gas.
const bottleScene = (s) => {
  const swap = s.scene === "bottles_swap";
  // The gas used since the first day (kg): a little noise, the same at every run.
  const used = (i) => (swap ? 5 : 0) + Array.from({ length: i }, (_, k) => 0.32 * (1 + 0.15 * Math.sin((k + 1) * 1.7))).reduce((x, y) => x + y, 0);
  const kg = (i) => [Math.max(0, 13 - used(i)), 13 - Math.max(0, used(i) - 13)];
  const ids = ["sensor.gas_bottle_1_level", "sensor.gas_bottle_2_level"];
  const pct = (v) => Math.round((v / 13) * 1000) / 10;
  const last = kg(30);
  const states = Object.fromEntries(ids.map((id, i) => [id, st(id, String(pct(last[i])), { unit_of_measurement: "%", friendly_name: `Gas bottle ${i + 1} level`, state_class: "measurement" })]));
  states["binary_sensor.gas_changeover"] = st("binary_sensor.gas_changeover", swap ? "on" : "off", { friendly_name: "Gas changeover valve" });
  const rows = (i) => Array.from({ length: 31 }, (_, k) => ({ start: day(k - 30), end: day(k - 29), mean: pct(kg(k)[i]) }));
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      entities: Object.fromEntries(ids.map((id) => [id, { entity_id: id, platform: "mopeka", device_id: id }])),
      states,
      __ws: { stats: { [ids[0]]: rows(0), [ids[1]]: rows(1) } },
    },
    config: { bottles: ids, changeover: "binary_sensor.gas_changeover", ...s.config },
    open: s.open,
  };
};

// Septic tanks of 3 000 L, read from the house's water meter (litres a day) less the garden tap, since the day the tank
// was last emptied (an input_datetime), the emptying company two weeks away: septic — emptied 178 days ago, 2 040 L in at
// about 11 L a day, 84 days to emptying; septic_full — emptied 79 days ago at 35 L a day, 93 %, book the emptying now.
const septicScene = (s) => {
  const full = s.scene === "septic_full";
  const ago = full ? 79 : 178;
  const net = full ? 34.9 : 11.43;
  const from = Math.max(ago, 30);
  const ids = ["sensor.water_meter", "sensor.garden_tap"];
  // A little noise, the same at every run; the garden tap runs one day in four.
  const tap = (k) => (k % 4 === 0 ? 60 : 0);
  const meter = (k) => Math.round(net * (1 + 0.2 * Math.sin((k + 1) * 1.3)) * 10) / 10 + tap(k);
  const rows = (f) => Array.from({ length: from + 1 }, (_, k) => ({ start: day(k - from), end: day(k - from + 1), change: f(k) }));
  const d = new Date(day(-ago));
  const emptied = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      entities: {},
      states: {
        [ids[0]]: st(ids[0], "1284.36", { unit_of_measurement: "m³", device_class: "water", state_class: "total_increasing", friendly_name: "Water meter" }),
        [ids[1]]: st(ids[1], "96.20", { unit_of_measurement: "m³", device_class: "water", state_class: "total_increasing", friendly_name: "Garden tap" }),
        "input_datetime.septic_emptied": st("input_datetime.septic_emptied", emptied, { has_date: true, has_time: false, friendly_name: "Septic tank emptied" }),
        "script.book_septic_emptying": st("script.book_septic_emptying", "off", { friendly_name: "Book the septic emptying" }),
      },
      __ws: { stats: { [ids[0]]: rows(meter), [ids[1]]: rows(tap) } },
    },
    config: { tank_type: "septic", water_meter: ids[0], exclude: [ids[1]], last_emptied: "input_datetime.septic_emptied", book_action: "script.book_septic_emptying", capacity: 3000, delivery_days: 14, ...s.config },
    open: s.open,
  };
};

export const setup = (s) => {
  if (s.scene?.startsWith("bottles")) return bottleScene(s);
  if (s.scene?.startsWith("septic")) return septicScene(s);
  const v = SCENES[s.scene];
  const q = series(v);
  const now = v.noHistory ? v.start : q.at(-1);
  const value = reading(v, now);
  const states = { [v.id]: st(v.id, value.toFixed(v.unit === "kg" ? 0 : 1), { unit_of_measurement: v.unit, friendly_name: v.name, state_class: "measurement" }) };
  const rows = v.noHistory ? [] : q.map((x, i) => ({ start: day(i - 30), end: day(i - 29), mean: Math.round(reading(v, x) * 100) / 100 }));
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      entities: { [v.id]: { entity_id: v.id, platform: v.platform, device_id: "tank" } },
      states,
      __ws: { stats: { [v.id]: rows } },
    },
    config: { entity: v.id, capacity: v.capacity, ...(v.height ? { height: v.height } : {}), ...s.config },
    open: s.open,
  };
};
