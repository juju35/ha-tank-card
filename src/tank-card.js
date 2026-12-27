/**
 * tank-card / tank-mini-card: a tank's level, illustrated. Heating oil, propane, rainwater or pellets: the days left at the
 * current use, the runway to empty with the date to order by and the delivery time, the level, the use and the history.
 * https://github.com/juju35/ha-tank-card
 */

// The badge's icon of each state (its colour is the stylesheet's).
const TK_ICONS = { oil: "mdi:storage-tank", propane: "mdi:propane-tank", water: "mdi:water-well", pellets: "mdi:silo", bottles: "mdi:gas-cylinder", septic: "mdi:storage-tank-outline" };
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
// The illustrated header's scene, 230 × 80 (x 200 to 430; 90 for the septic tank, down into the soil), drawn from the
// banner's right edge and fading in after the text: a place for each type, its tank filled to its level with what it holds
// (the surface of a liquid sways a little). Heating oil: a cellar, the tank lying on its two feet beside the boiler, its
// gauge's needle at the level. Propane: the tank in the garden, its gauge too. Rainwater: a cistern under the gutter, its
// sight glass at the level. Pellets: a silo feeding the stove. Gas bottles: on the terrace, joined to the changeover valve.
// A septic tank: buried in the garden, seen in section. `warn`: to order or nearly empty, a warning sign. By night (the dark
// theme) everything is darker.
const tkScene = ({ night, share, type, animate, uid, bottles, warn }) => {
  const k = (day, dark) => (night ? dark : day);
  const s = share == null ? 0 : Math.min(1, Math.max(0, share));
  const unknown = k("#d5dae1", "#4a515b");
  const label = (v) => (v == null ? "—" : `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`);
  // A liquid's surface: a wave over the inside's width, swaying when animated, its top a little lighter.
  const liquid = (ix, iw, top, bottom, fill, known = share != null) => {
    const sway = animate && known ? `<animateTransform attributeName="transform" type="translate" values="0 0;-12 0;0 0" dur="${TK_LOOP}s" repeatCount="indefinite"/>` : "";
    const wave = `M${ix - 10} ${top.toFixed(1)}q12 -2.5 24 0${" t24 0".repeat(Math.ceil((iw + 20) / 24))}`;
    return `<g>${sway}<path d="${wave}V${bottom + 4}H${ix - 10}Z" fill="${known ? fill : unknown}"/>${known ? `<path d="${wave}v3H${ix - 10}Z" fill="#fff" opacity=".3"/>` : ""}</g>`;
  };
  const needle = (x, y) => `<path d="M${x} ${y}v-6.5" stroke="#e5484d" stroke-width="1.8" stroke-linecap="round" transform="rotate(${(-120 + 240 * s).toFixed(1)} ${x} ${y})"/>`;
  const sign = (x, y) => (warn ? `<g class="sign" transform="translate(${x} ${y})"><path d="M0 -8l9 15h-18Z" fill="#e5383b" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 -2.5v4.5M0 4.7v.1" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` : "");
  const stars = night ? [[212, 34], [254, 6], [300, 10], [312, 26], [376, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#fff" opacity=".8"/>`).join("") : "";
  if (type === "bottles") {
    // Gas bottles standing side by side, each filled to its level (`bottles`: [{ share, role }]), a hose from each valve to
    // the changeover valve on the wall, whose indicator is green on the first bottle and red once it has switched to the
    // spare.
    const list = (bottles || []).slice(0, 3);
    const places = [[334], [292, 380], [281, 334, 387]][Math.max(0, list.length - 1)];
    const bodies = list
      .map((b, i) => {
        const x = places[i];
        const c = x + 17;
        const bs = b.share == null ? 0 : Math.min(1, Math.max(0, b.share));
        const hose = c < 340 ? `M${c} 23Q${c} 8 334 10` : c > 362 ? `M${c} 23Q${c} 8 368 10` : `M${c} 23V18`;
        return `<path d="${hose}" stroke="${k("#e8892c", "#d97a20")}" stroke-width="2.8" fill="none" stroke-linecap="round"/><g transform="translate(${x - 292} 0)"><path d="M292 42q0 -9 9 -10h16q9 1 9 10V77q0 3 -3 3H295q-3 0 -3 -3Z" fill="${k("#f4f7f9", "#aeb8c6")}" stroke="#8b98a8" stroke-width="1.6"/>
          <defs><clipPath id="tk${uid}b${i}"><path d="M294 43q0 -8 8 -9h14q8 1 8 9V76q0 2 -2 2H296q-2 0 -2 -2Z"/></clipPath></defs>
          <g clip-path="url(#tk${uid}b${i})">${liquid(294, 30, 78 - 43 * bs, 78, "#5fa8e0", b.share != null)}<rect x="297" y="38" width="3.5" height="36" fill="#fff" rx="1.7" opacity=".45"/></g>
          <rect x="301" y="26" width="16" height="7" fill="#59636f" rx="2"/><rect x="305" y="22" width="8" height="5" fill="#8b98a8" rx="1"/><rect x="297" y="54" width="24" height="11" fill="${k("#fff", "#24303d")}" rx="2" opacity=".9"/><text x="309" y="62.5" text-anchor="middle" font-size="8" font-weight="700" fill="${k("#24384f", "#fff")}" font-family="Roboto, Arial, sans-serif">${label(b.share)}</text></g>`;
      })
      .join("");
    return `${stars}${night ? `<circle cx="238" cy="15" r="19.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="238" cy="15" r="6.5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="236" cy="13.5" r="1.56"/><circle cx="240.2" cy="16.4" r="1.95"/><circle cx="237.4" cy="18.4" r="0.97"/></g>` : `<circle cx="238" cy="15" r="22.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="238" cy="15" r="7.5" fill="#ffb400"/>`}<g transform="translate(268 18) scale(0.7)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M0 74Q70 62 140 68T268 56T372 58T430 52V90H0Z" fill="${k("#b2daa4", "#214250")}"/><path d="M0 82Q110 74 200 76T330 70T430 73V90H0Z" fill="${k("#85c366", "#1e4536")}"/><rect x="274" y="0" width="156" height="80" fill="${k("#f9dcb6", "#584b39")}"/><path d="M274 8H430M274 16H430M274 24H430M274 32H430M274 40H430M274 48H430M274 56H430M274 64H430M274 72H430" stroke="${k("#dcb583", "#463b2c")}" stroke-width=".8"/>
      <path d="M228 80v-20h34v20Z" fill="${k("#3a434e", "#59636f")}"/><rect x="224" y="54" width="42" height="6" fill="#24303d" rx="2"/><path d="M226 54q0 -16 19 -16t19 16Z" fill="#e2503c"/><path d="M240 36h10" stroke="#24303d" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M231 66h28" stroke="#8b98a8" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M234 34q-3 -4 0 -8t0 -8M241 34q-3 -4 0 -8t0 -8" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="M334 5H272" stroke="${k("#e0a82b", "#c98f1c")}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${bodies}<rect x="334" y="2" width="34" height="17" fill="${k("#dfe6ec", "#8b98a8")}" rx="4" stroke="#8b98a8"/><circle cx="351" cy="10.5" r="5.5" fill="#fff" stroke="#8b98a8" stroke-width=".8"/><circle class="valve" cx="351" cy="10.5" r="4" fill="${bottles?.reserve ? "#e03131" : "#2f9e44"}"/>`;
  }
  if (type === "pellets") {
    // The silo: a dome, its cone and outlet under it; an empty silo shows no pellets in its cone.
    const top = 66 - 60 * s;
    const bits = Array.from({ length: 34 }, (_, i) => [289 + ((i * 17) % 60), 8 + ((i * 29) % 56), (i * 41) % 180])
      .filter(([, y]) => y > top + 3)
      .map(([x, y, a], i) => `<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${i % 2 ? "#a8692f" : "#e6b06e"}" transform="rotate(${a} ${x} ${y})"/>`)
      .join("");
    const pile = share == null ? `<rect x="286" y="4" width="66" height="62" fill="${unknown}"/>` : s > 0 ? `<path d="M286 ${(top + 5).toFixed(1)}Q319 ${(top - 7).toFixed(1)} 352 ${(top + 5).toFixed(1)}V70H286Z" fill="#c98a4b"/>${bits}` : "";
    return `<rect x="229.5" y="19.5" width="31" height="27" rx="1.5" fill="${k("#fff", "#8b95a6")}"/><rect x="232" y="22" width="26" height="22" fill="${k("#b7dff8", "#1f3255")}"/><svg x="232" y="22" width="26" height="22" viewBox="232 22 26 22">${night ? `<circle cx="250.2" cy="28.16" r="9.6" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="250.2" cy="28.16" r="3.2" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="248.2" cy="26.66" r="0.77"/><circle cx="252.4" cy="29.56" r="0.96"/><circle cx="249.6" cy="31.56" r="0.48"/></g>` : `<circle cx="250.72" cy="28.6" r="10.8" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="250.72" cy="28.6" r="3.6" fill="#ffb400"/>`}<g transform="translate(239.8 31.24) scale(0.32)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M232 40.04q7.8 -3.96 15.6 -1.1t13 0V44H232Z" fill="${k("#8ccb6d", "#1f4a3a")}"/></svg><path d="M245 22V44M232 33H258" stroke="${k("#fff", "#8b95a6")}" stroke-width="1.7"/><rect x="227.5" y="46" width="35" height="2.4" rx="1" fill="${k("#e6e9ee", "#717b8c")}"/><path d="M226 67q-2 7 0 13h22q2 -7 0 -13q-11 -3 -22 0Z" fill="${k("#fff4dc", "#9a8a68")}" stroke="#b8976a" stroke-width=".8"/><rect x="230" y="69.5" width="14" height="5.5" fill="#4f9d62" rx="1"/><path d="M250 67q-2 7 0 13h22q2 -7 0 -13q-11 -3 -22 0Z" fill="${k("#fff4dc", "#9a8a68")}" stroke="#b8976a" stroke-width=".8"/><rect x="254" y="69.5" width="14" height="5.5" fill="#4f9d62" rx="1"/><path d="M238 54q-2 7 0 13h22q2 -7 0 -13q-11 -3 -22 0Z" fill="${k("#fff4dc", "#9a8a68")}" stroke="#b8976a" stroke-width=".8"/><rect x="242" y="56.5" width="14" height="5.5" fill="#4f9d62" rx="1"/><path d="M292 54L286 80M346 54L352 80" stroke="#7b8794" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M288 14q0 -9 31 -9t31 9V52L327 66H311L288 52Z" fill="${k("#f4f7f9", "#aeb8c6")}" stroke="#8b98a8" stroke-width="2"/>
      <defs><clipPath id="tk${uid}"><path d="M290 15q0 -8 29 -8t29 8V51L326.5 64H311.5L290 51Z"/></clipPath></defs><g clip-path="url(#tk${uid})">${pile}</g>
      <rect x="300" y="30" width="38" height="14" fill="${k("#fff", "#24303d")}" rx="4" opacity=".92"/><text x="319" y="40.5" text-anchor="middle" font-size="10" font-weight="700" fill="${k("#8a4f1c", "#ffc79a")}" font-family="Roboto, Arial, sans-serif">${label(share)}</text><rect x="314" y="66" width="10" height="5" fill="#7b8794"/><path d="M319 73H378" stroke="#8b98a8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M324 76l3 -6M331 76l3 -6M338 76l3 -6M345 76l3 -6M352 76l3 -6M359 76l3 -6M366 76l3 -6M373 76l3 -6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><rect x="378" y="22" width="42" height="58" fill="#303944" rx="3"/><rect x="394" y="0" width="9" height="22" fill="#8b98a8"/><rect x="383" y="27" width="32" height="10" fill="#10161d" rx="1.5"/><ellipse cx="399" cy="54" rx="26" ry="22" fill="#ff8a2b" opacity="0.17"/><rect x="386" y="42" width="26" height="24" fill="#120d0a" rx="2"/><path d="M391 66q-2 -9 4 -14q0 5 3 5q0 -8 5 -12q-1 7 3 11q3 4 1 10Z" fill="#ff7a1a"/><path d="M395 66q0 -5 3 -7q1 3 3 2q1 -3 2 -4q1 4 2 9Z" fill="#ffd257"/><path d="M388 32h22" stroke="#ffb27a" stroke-width="2.4" stroke-dasharray="4 2"/>${sign(278, 13)}`;
  }
  if (type === "water") {
    // The cistern under the gutter: ribbed, its lid, the sight glass at the level, a tap and a watering can.
    return `${stars}<g transform="translate(240 17) scale(0.9)"><g fill="${k("#8090a2", "#3d4c63")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.22"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#55657a", "#263247")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><g transform="translate(332 12) scale(0.7)"><g fill="${k("#8090a2", "#3d4c63")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.22"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#55657a", "#263247")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M0 74Q70 62 140 68T268 56T372 58T430 52V90H0Z" fill="${k("#b2daa4", "#214250")}"/><path d="M0 82Q110 74 200 76T330 70T430 73V90H0Z" fill="${k("#85c366", "#1e4536")}"/><g transform="translate(230 80) scale(0.95)"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#0b2239" opacity=".2"/><path d="M-1.8 0L-1.2 -17H1.2L1.8 0Z" fill="${k("#6e4027", "#4a3020")}"/><g fill="${k("#8cbf34", "#305b3d")}"><circle cx="-8" cy="-22" r="8"/><circle cx="8" cy="-21" r="8.5"/><circle cx="-4" cy="-31" r="9"/><circle cx="6" cy="-32" r="8"/><circle cx="0" cy="-24" r="9"/></g><path d="M0 -14V-28M0 -20L-5 -25M0 -22L5 -27" stroke="${k("#6e4027", "#4a3020")}" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${k("#d3ea7a", "#5c8f60")}" stroke-width="1.2" stroke-linecap="round" opacity=".8"><path d="M-10 -34a7 7 0 0 1 5 -4.5M3 -38a6 6 0 0 1 6 0M-14 -25a6 6 0 0 1 2 -3"/></g></g><g transform="translate(262 80)" fill="${k("#73b22f", "#2b5539")}"><circle cx="-6" cy="-3.5" r="4.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="6.5" cy="-4" r="5"/><rect x="-10.5" y="-4" width="22" height="4" rx="2"/></g><rect x="372" y="14" width="58" height="66" fill="${k("#f7e6c8", "#5d5545")}"/><rect x="358" y="17" width="72" height="4" fill="${k("#eef2f5", "#8b98a8")}" rx="2"/><rect x="396" y="32" width="18" height="18" fill="${k("#bfe2f7", "#ffd86b")}" rx="0.6" stroke="#fff" stroke-width="1.6"/><path d="M405 32V50M396 41H414" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M362 20V26H334V30" stroke="${k("#dfe6ec", "#98a4b3")}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="280" y="32" width="70" height="46" fill="${k("#449c76", "#32694f")}" rx="7"/><rect x="286" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="297" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="308" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="319" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="330" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="341" y="34" width="4" height="42" fill="#fff" rx="2" opacity=".13"/><rect x="300" y="26" width="30" height="7" fill="${k("#2f8562", "#28573f")}" rx="2"/><rect x="289" y="39" width="13" height="33" fill="${k("#dff2fd", "#33475e")}" rx="2" stroke="#fff" stroke-width="1"/><svg x="290" y="40" width="11" height="31" viewBox="290 40 11 31">${liquid(290, 11, 71 - 31 * s, 71, "#3fa7ff")}</svg><path d="M290 45h4M290 51h4M290 57h4M290 63h4" stroke="#1c4f7a" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="326" y="60" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Roboto, Arial, sans-serif">${label(share)}</text><rect x="276" y="77" width="78" height="3" fill="${k("#b9b3a6", "#59584f")}" rx="1"/><rect x="349" y="64" width="8" height="4" fill="#e0b84a" rx="1"/><path d="M355 68v3" stroke="#e0b84a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(355 74) scale(0.6)"><path d="M0 -4q4.5 5.5 0 8q-4.5 -2.5 0 -8" fill="#3fa7ff"/></g><path d="M364 80l2 -12h12l2 12Z" fill="#ff8a5c"/><path d="M378 71l8 -5M366 68q6 -8 12 0" stroke="#ff8a5c" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g stroke="${k("#4a90c8", "#8fb8e6")}" stroke-width="1.3" stroke-linecap="round" opacity=".6">${Array.from({ length: 16 }, (_, i) => `<path d="M${222 + ((i * 29) % 205)} ${28 + ((i * 13) % 40)}l-2.5 7"/>`).join("")}</g>${sign(270, 40)}`;
  }
  if (type === "septic") {
    // The garden cut away beside the house: the lawn, the soil in section, the tank buried in it with its two risers and
    // their lids, the inlet pipe from the house and the outlet towards the drain field. Inside, the sludge at the bottom,
    // the liquid above it to the level, a thin scum on top; the dashed line where it is full turns red once nearly full.
    const top = 83 - 32 * s;
    const sludge = 83 - 32 * s * 0.38;
    const high = share != null && s >= TK_SEPTIC_HIGH;
    return `${stars}<g transform="translate(22 0)">${night ? `<circle cx="238" cy="14" r="19.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="238" cy="14" r="6.5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="236" cy="12.5" r="1.56"/><circle cx="240.2" cy="15.4" r="1.95"/><circle cx="237.4" cy="17.4" r="0.97"/></g>` : `<circle cx="238" cy="14" r="22.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="238" cy="14" r="7.5" fill="#ffb400"/>`}<g transform="translate(270 14) scale(0.6)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M0 38Q120 28 240 34T430 30V60H0Z" fill="${k("#b9e0a4", "#24524a")}"/><g transform="translate(224 42) scale(0.75)"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#0b2239" opacity=".2"/><path d="M-1.8 0L-1.2 -17H1.2L1.8 0Z" fill="${k("#6e4027", "#4a3020")}"/><g fill="${k("#8cbf34", "#305b3d")}"><circle cx="-8" cy="-22" r="8"/><circle cx="8" cy="-21" r="8.5"/><circle cx="-4" cy="-31" r="9"/><circle cx="6" cy="-32" r="8"/><circle cx="0" cy="-24" r="9"/></g><path d="M0 -14V-28M0 -20L-5 -25M0 -22L5 -27" stroke="${k("#6e4027", "#4a3020")}" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${k("#d3ea7a", "#5c8f60")}" stroke-width="1.2" stroke-linecap="round" opacity=".8"><path d="M-10 -34a7 7 0 0 1 5 -4.5M3 -38a6 6 0 0 1 6 0M-14 -25a6 6 0 0 1 2 -3"/></g></g><rect x="376" y="8" width="54" height="36" fill="${k("#f8e7c9", "#5d5545")}"/><rect x="384" y="20" width="12" height="12" fill="${k("#bfe2f7", "#ffd86b")}" rx="0.6" stroke="#fff" stroke-width="1.6"/><path d="M390 20V32M384 26H396" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="406" y="20" width="11" height="24" fill="${k("#3f8f86", "#28584f")}" rx="1"/><rect x="170" y="42" width="260" height="5" fill="${k("#6fbf4b", "#2a5f3d")}"/><rect x="170" y="47" width="260" height="43" fill="${k("#a9784c", "#4a3524")}"/><rect x="170" y="68" width="260" height="22" fill="${k("#8f623c", "#3a2a1d")}"/>
      <ellipse cx="214" cy="58" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="232" cy="76" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="256" cy="60" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="372" cy="80" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="398" cy="70" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="420" cy="60" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><ellipse cx="246" cy="86" rx="5" ry="2.6" fill="${k("#c39d78", "#5f4732")}"/><path d="M412 44V55H356" stroke="${k("#dfe6ec", "#98a4b3")}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M280 60H256" stroke="${k("#dfe6ec", "#98a4b3")}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M254 60H222" stroke="${k("#dfe6ec", "#98a4b3")}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 4"/><rect x="280" y="48" width="76" height="38" fill="${k("#cfd6dc", "#7b8797")}" rx="4" stroke="#8b98a8" stroke-width="1.6"/>
      <defs><clipPath id="tk${uid}"><rect x="283" y="51" width="70" height="32" rx="2"/></clipPath></defs>
      <g clip-path="url(#tk${uid})"><rect x="283" y="51" width="70" height="32" fill="${k("#f3f5f7", "#2b333d")}"/>${
        share == null
          ? ""
          : `${liquid(283, 70, top, 83, "#9aa865")}<rect x="283" y="${(top - 0.5).toFixed(1)}" width="70" height="2" fill="${k("#c2b48a", "#7d7558")}"/><path d="M283 ${sludge.toFixed(1)}q17.5 -2 35 0t35 0V84H283Z" fill="#6b6a3a"/>`
      }<rect x="317" y="54" width="3" height="21" fill="${k("#cfd6dc", "#7b8797")}"/><path class="full${high ? " high" : ""}" d="M283 53.6H353" stroke="${high ? "#e5484d" : "#8b98a8"}" stroke-width="1.2" stroke-dasharray="3 2"/></g>
      <rect x="294" y="43" width="14" height="8" fill="#8b98a8"/><rect x="292" y="40" width="18" height="4" fill="#4f9d62" rx="1.5"/><rect x="332" y="43" width="14" height="8" fill="#8b98a8"/><rect x="330" y="40" width="18" height="4" fill="#4f9d62" rx="1.5"/><rect x="302" y="62" width="32" height="13" fill="${k("#fff", "#24303d")}" rx="4" opacity=".94"/><text x="318" y="71.5" text-anchor="middle" font-size="9" font-weight="700" fill="${k("#4f5a1f", "#d6e39a")}" font-family="Roboto, Arial, sans-serif">${label(share)}</text><path d="M266 42v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="266" cy="37.4" r="1.5" fill="#ff6f91" opacity="${k("1", "0.6")}"/><circle cx="266" cy="37.4" r=".55" fill="#fff3b0"/><path d="M272 42v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="272" cy="37.4" r="1.5" fill="#ffd166" opacity="${k("1", "0.6")}"/><circle cx="272" cy="37.4" r=".55" fill="#fff3b0"/><path d="M362 42v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="362" cy="37.4" r="1.5" fill="#ff6f91" opacity="${k("1", "0.6")}"/><circle cx="362" cy="37.4" r=".55" fill="#fff3b0"/></g>`;
  }
  if (type === "propane") {
    // The tank in the garden behind its fence, its gauge at the level, the yellow gas pipe to the house.
    return `${stars}${night ? `<circle cx="236" cy="17" r="19.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="236" cy="17" r="6.5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="234" cy="15.5" r="1.56"/><circle cx="238.2" cy="18.4" r="1.95"/><circle cx="235.4" cy="20.4" r="0.97"/></g>` : `<circle cx="236" cy="17" r="22.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="236" cy="17" r="7.5" fill="#ffb400"/>`}<g transform="translate(272 18) scale(0.75)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><g transform="translate(350 14) scale(0.55)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M0 74Q70 62 140 68T268 56T372 58T430 52V90H0Z" fill="${k("#b2daa4", "#214250")}"/><path d="M0 82Q110 74 200 76T330 70T430 73V90H0Z" fill="${k("#85c366", "#1e4536")}"/><g transform="translate(206 80) scale(1.2)" fill="${k("#73b22f", "#2b5539")}"><circle cx="-6" cy="-3.5" r="4.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="6.5" cy="-4" r="5"/><rect x="-10.5" y="-4" width="22" height="4" rx="2"/></g><g transform="translate(226 80) scale(1.2)" fill="${k("#73b22f", "#2b5539")}"><circle cx="-6" cy="-3.5" r="4.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="6.5" cy="-4" r="5"/><rect x="-10.5" y="-4" width="22" height="4" rx="2"/></g><g transform="translate(246 80) scale(1.2)" fill="${k("#73b22f", "#2b5539")}"><circle cx="-6" cy="-3.5" r="4.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="6.5" cy="-4" r="5"/><rect x="-10.5" y="-4" width="22" height="4" rx="2"/></g><rect x="262" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="271" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="280" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="289" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="298" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="307" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="316" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="325" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="334" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="343" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="352" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="361" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><rect x="370" y="40" width="6.5" height="40" fill="${k("#c99a68", "#5b4636")}" rx="0.6"/><path d="M260 48H380M260 70H380" stroke="${k("#a57a4e", "#43342a")}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="318" cy="80" rx="48" ry="2" fill="#000" opacity=".22"/><rect x="286" y="68" width="9" height="12" fill="#8b98a8"/><rect x="341" y="68" width="9" height="12" fill="#8b98a8"/><rect x="270" y="34" width="96" height="38" fill="${k("#e7ecf0", "#95a0af")}" rx="19" stroke="#9fabb7" stroke-width="1.5"/><rect x="274" y="38" width="88" height="30" fill="${k("#eef4f9", "#5d6b7c")}" rx="15" stroke="${k("#b6c1cd", "#49566a")}"/>
      <defs><clipPath id="tk${uid}"><rect x="274" y="38" width="88" height="30" rx="15"/></clipPath></defs><g clip-path="url(#tk${uid})">${liquid(274, 88, 68 - 30 * s, 68, "#5fa8e0")}</g>
      <path d="M282 42q6 -3 16 -3" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="309" y="28" width="18" height="7" fill="#2f8f5a" rx="2"/><circle cx="318" cy="53" r="9.5" fill="#fff" stroke="#59636f" stroke-width="1.3"/>${needle(318, 53)}${warn ? `<path d="M340 46l8 14h-16Z" fill="#ffc531" stroke="#33302a" stroke-width="1.2" stroke-linejoin="round"/><path d="M340 51v4M340 57.5v.1" stroke="#33302a" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<rect x="392" y="14" width="38" height="66" fill="${k("#f6e9d3", "#4e5561")}"/><path d="M386 16L430 -2V10L392 18Z" fill="${k("#b9553a", "#5f3226")}"/><rect x="402" y="28" width="18" height="18" fill="${k("#bfe2f7", "#ffd86b")}" rx="0.6" stroke="#fff" stroke-width="1.6"/><path d="M411 28V46M402 37H420" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M366 60H386V66H396" stroke="#e0a82b" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="394" y="60" width="9" height="12" fill="${k("#dfe5ea", "#8b95a3")}" rx="1" stroke="#9fabb7" stroke-width=".7"/><path d="M262 81v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="262" cy="76.4" r="1.5" fill="#ff6f91" opacity="${k("1", "0.6")}"/><circle cx="262" cy="76.4" r=".55" fill="#fff3b0"/><path d="M376 81v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="376" cy="76.4" r="1.5" fill="#ffd166" opacity="${k("1", "0.6")}"/><circle cx="376" cy="76.4" r=".55" fill="#fff3b0"/><path d="M382 81v-4" stroke="${k("#4d9438", "#3d7a55")}" stroke-width=".8"/><circle cx="382" cy="76.4" r="1.5" fill="#ff6f91" opacity="${k("1", "0.6")}"/><circle cx="382" cy="76.4" r=".55" fill="#fff3b0"/>`;
  }
  // Heating oil: the cellar, the tank lying on its two feet, its filler cap and its gauge, the boiler.
  return `<rect x="228" y="22" width="46" height="3" fill="${k("#a87447", "#6b4d35")}" rx="1"/><rect x="228" y="46" width="46" height="3" fill="${k("#a87447", "#6b4d35")}" rx="1"/><rect x="231" y="10" width="8" height="12" fill="#e2574c" rx="2" opacity=".9"/><rect x="231" y="8" width="8" height="3" fill="#59636f" rx="0.8"/><rect x="241" y="10" width="8" height="12" fill="#f2b03d" rx="2" opacity=".9"/><rect x="241" y="8" width="8" height="3" fill="#59636f" rx="0.8"/><rect x="251" y="10" width="8" height="12" fill="#6bb04f" rx="2" opacity=".9"/><rect x="251" y="8" width="8" height="3" fill="#59636f" rx="0.8"/><rect x="261" y="10" width="8" height="12" fill="#e08a3c" rx="2" opacity=".9"/><rect x="261" y="8" width="8" height="3" fill="#59636f" rx="0.8"/><path d="M232 46V36l2 -3v-5h3v5l2 3v10Z" fill="#5b8a4a"/><path d="M242 46V36l2 -3v-5h3v5l2 3v10Z" fill="#7a3b4a"/><path d="M252 46V36l2 -3v-5h3v5l2 3v10Z" fill="#5b8a4a"/><path d="M262 46V36l2 -3v-5h3v5l2 3v10Z" fill="#7a3b4a"/><ellipse cx="331" cy="80" rx="46" ry="2" fill="#000" opacity=".2"/><rect x="300" y="68" width="7" height="12" fill="#6b7786"/><rect x="355" y="68" width="7" height="12" fill="#6b7786"/><rect x="286" y="24" width="90" height="46" fill="${k("#eef3f7", "#c4cdd8")}" rx="22"/>
    <defs><clipPath id="tk${uid}"><rect x="287" y="25" width="88" height="44" rx="21"/></clipPath></defs><g clip-path="url(#tk${uid})">${liquid(287, 88, 69 - 44 * s, 69, "#e08a2b")}</g>
    <rect x="286" y="24" width="90" height="46" fill="none" rx="22" stroke="#8b98a8" stroke-width="2.4"/><path d="M298 33q6 -5 16 -5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="323" y="18" width="16" height="7" fill="#8b98a8" rx="1.5"/><circle cx="331" cy="47" r="9" fill="#fff" stroke="#8b98a8" stroke-width="1.3"/>${needle(331, 47)}<path d="M376 60H388V66H392" stroke="#c0703a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="392" y="30" width="30" height="50" fill="#ca4332" rx="3"/><rect x="397" y="36" width="20" height="9" fill="#24303d" rx="1"/><path d="M400 40.5h14" stroke="#ffb48a" stroke-width="2.4" stroke-dasharray="3 1.5"/><rect x="398" y="54" width="18" height="14" fill="#1c1411" rx="1.5"/><path d="M402 68q-1 -6 4 -10q0 4 3 5q3 2 2 5Z" fill="#ff9d2e"/><path d="M407 30V0" stroke="#8b98a8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="407" cy="60" rx="24" ry="20" fill="#ff9d4a" opacity="0.12"/>${sign(280, 20)}`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".room")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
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

  // The illustrated header: the badge (the type's icon, in the state's colour), the title and `sub` on the wall or the
  // sky at the left, the tank at the right, a 10 px floor strip edge to edge. `ring`: the mini card's level around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = tkScene({ night, share: m.share, type: m.type, animate: this._animate(), uid: this._id(), bottles: m.bottles, warn: ["order_now", "empty", "low"].includes(m.state) });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner t-${m.type}${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="${TK_ICONS[m.type]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="200 0 230 ${m.type === "septic" ? 90 : 80}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see tkPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      tkPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
    fitScene(this.shadowRoot, ".head :is(.title, .subt, .bpill, .r)", 0.55);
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
      if (this._paint(m.state, `${head}<div class="box hint">${rcEsc(this._t(m.none ? "no_tank" : m.state === "no_emptied" ? "no_emptied" : "st_offline"))}</div>${m.state === "no_emptied" ? this._actions(m) : ""}`, "", dk)) this._fitPill();
      return;
    }
    if (this._paint(m.state, head + this._big(m) + this._runway(m) + this._tileRow(m) + this._history(m) + this._actions(m), "", dk)) this._fitPill();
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
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: repeating-linear-gradient(rgba(120,90,50,.12) 0 1px, transparent 1px 8px), conic-gradient(at 1px 8px, transparent 75%, rgba(120,90,50,.12) 0) 0 0 / 20px 16px, conic-gradient(at 1px 8px, transparent 75%, rgba(120,90,50,.12) 0) 10px 8px / 20px 16px, linear-gradient(#e6dccb, #cbbda5);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: repeating-linear-gradient(rgba(0,0,0,.18) 0 1px, transparent 1px 8px), conic-gradient(at 1px 8px, transparent 75%, rgba(0,0,0,.18) 0) 0 0 / 20px 16px, conic-gradient(at 1px 8px, transparent 75%, rgba(0,0,0,.18) 0) 10px 8px / 20px 16px, linear-gradient(#3a342b, #2b2620); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    /* The place of each type: the cellar's bricks (above), the boiler room's planks, or the garden's sky. */
    .banner.t-pellets { background: repeating-linear-gradient(90deg, rgba(120,90,50,.2) 0 1px, transparent 1px 16px), linear-gradient(#f3e9da, #dcc9a8); }
    .banner.t-pellets.night { background: repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 1px, transparent 1px 16px), linear-gradient(#332d25, #443a2e); }
    .banner:is(.t-propane, .t-bottles, .t-septic) { background: linear-gradient(#e3f2fd, #9fd0f5); }
    .banner.t-water { background: linear-gradient(#e3ebf3, #b9cadb); }
    .banner.night:is(.t-propane, .t-bottles, .t-septic, .t-water) { background: linear-gradient(#14233f, #294468); }
    /* --sw is the width the text leaves the picture, which fades in after it; --sk its scale. */
    .banner .room { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: hidden;
                    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
    .banner.t-septic .room { bottom: 0; height: calc(90px * var(--sk, 1)); }
    .banner:has(.zoom) .room { right: 26px; --sf2: 14px; }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#8f8a80, #8f8a80) 0 0 / 100% 1px no-repeat, linear-gradient(#a9a397, #99938a); }
    .banner.night .ground { background: linear-gradient(#4b463d, #4b463d) 0 0 / 100% 1px no-repeat, linear-gradient(#3b372f, #2f2b25); }
    .banner:is(.t-propane, .t-water) .ground { background: repeating-linear-gradient(90deg, #6fbf4b 0 22px, #5fb03e 22px 44px); }
    .banner.night:is(.t-propane, .t-water) .ground { background: repeating-linear-gradient(90deg, #2a5f3d 0 22px, #245433 22px 44px); }
    .banner.t-septic .ground { background: #8f623c; }
    .banner.night.t-septic .ground { background: #3a2a1d; }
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
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .75; } .banner .subt .sq { display: none; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .55; } }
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
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${sp ? " tsp" : ""}${this._dark() ? " dk" : ""}`, this._banner(m, sp ? spSub : chips ? `<div class="rs">${chips}</div>` : "", ring, m.none ? "" : status))
      : this._paintMini({ level: m.state, icon: TK_ICONS[m.type], status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "", ring, bindChips: false, title: m.name });
    if (!drawn) return;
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
