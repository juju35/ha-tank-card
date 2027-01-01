# Changelog

## 1.3.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.3.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.3.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.3.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.3.0 - 2026-12-22

### Features
- The illustrated header is redrawn for each type of tank, day and night: heating oil in a cellar beside its boiler, propane in the garden, rainwater under the gutter with its sight glass, pellets in a silo feeding the stove, gas bottles on the terrace, a septic tank buried in the garden.
- The level, the gauge's needle, the changeover valve and the « full » line follow the sensors as before; the share is written on the tank, and a warning sign shows when it is time to order.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.2.0 - 2026-12-20

### Features
- **Septic tank** (`tank_type: septic`): the tank buried in the garden under the house's wall, its two lids on the lawn, the sludge at the bottom and the liquid above it to its level, the dashed « full » line turning red near full. The **days to emptying**, the **runway to full** with the emptying company's delay (`delivery_days`) hatched from the « Book by » mark to full, its level, the water in a day and the day it was last emptied, the last 30 days of water into it, and two buttons: **Tank emptied** (sets `last_emptied` to today, or presses it) and **Book the emptying** (runs `book_action`). Without a level sensor, its level is estimated from the **water meter** (`water_meter`) since `last_emptied`, less the meters of `exclude` (garden tap, pool), in Home Assistant's time zone. Mini card: the level as a ring around the badge, the level and the days to emptying. In the visual editor and in every language.

## 1.1.0 - 2026-12-19

### Features
- **Gas bottles** (`bottles`): butane and propane bottles side by side, up to three, each filled to its level in the header and joined to the **changeover valve**, whose indicator turns red once it has switched to the spare (`changeover`). A row per bottle — in service, spare or empty, its kilograms and share —, the gas left in all of them, the **autonomy** at the current use and the day to swap the bottle in service; *Swap a bottle* once the valve is on the spare or a bottle is empty. A bottle is read in % or weighed by a scale (`tare`: its empty weight, taken off); `bottle_size` sets the gas of a full bottle (13 kg by default). A bottle whose sensor does not answer shows *Unavailable* and is left out of the gas left. In the visual editor and in every language.

## 1.0.7 - 2026-12-13

### Fixes
- Mini card: `illustration: false` now applies to the collapsed view too. Only the expanded view honoured it: the collapsed card kept the illustrated header. It now shows the plain compact header — the level ring around the tank's badge, the tank's name, the status and the level and days-left chips — and the zoom button works as before.

## 1.0.6 - 2026-12-10

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards and gives them their state before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its fields and lists again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load (a cold start, a network hiccup) is fetched again a few times, with a growing delay.
- The reading tiles have the 10 px radius of the other ha-* tiles.

## 1.0.5 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.0.4 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.0.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.0 - 2026-11-22

### Features
- First release: `tank-card` and `tank-mini-card`. Heating oil, propane, rainwater or pellets, from a level in %, a volume, a mass or a distance: the days left at the current use, the runway to empty with the date to order by and the delivery time, the level, the use and its trend, and the last 30 days with the refills; an illustrated header with the tank filled to its level. The use comes from a daily use sensor or from the recorder's daily statistics of the level.
