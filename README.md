# ha-tank-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-tank-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-tank-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-tank-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-tank-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-tank-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-tank-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-tank-card)](https://github.com/juju35/ha-tank-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-tank-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/icon.svg" alt="Tank Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-tank-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/mopeka.png" alt="Mopeka" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/esphome.png" alt="ESPHome" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/oilfox.png" alt="OilFox" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/smartoilgauge.png" alt="Smart Oil Gauge" height="24">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/zha.png" alt="ZHA" height="24">
</p>

An illustrated Lovelace card for **tank levels** — heating oil, propane, rainwater, pellets or a septic tank: the level, the litres left, the days left at the current use and a reminder to reorder.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-tank-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Tank](#screenshots) | `custom:tank-card` | The days left at the current use, the runway to empty with the date to order by and the delivery time, the level, the use and the last 30 days, under the tank drawn in its boiler room. |
| [Tank mini](#tank-mini) | `custom:tank-mini-card` | The level and the days left on two lines, with a zoom to the full card. |

| Heating oil | Pellets, order now |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-oil.png" alt="Heating oil" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-pellets.png" alt="Pellets, order now" width="400"> |

## Features

- **Days left**: the quantity left divided by the use per day, big, with the quantity of the capacity beside it
- **Runway to empty**: a bar from today to the day the tank is empty, the day to order by marked on it and the delivery time hatched after it, so that the delivery comes before the tank is empty; the order day is also when the level reaches `reorder_level` at the latest
- **Level, use, order by**: three tiles; the use with its trend against the week before; for rainwater, the day it is empty instead of an order
- **Last 30 days**: the use of each day, the refills marked
- **Any level sensor**: a share in %, a volume (L, m³, gal), a mass (kg, t, lb) or the distance from the top of the tank to the surface (cm, mm, m, in) with `height`
- **Heating oil, propane, rainwater or pellets** (`tank_type`, else from the sensor's name, platform and unit: a mass is pellets; *propane*, *LPG*, *GPL* or *Mopeka* is propane, never a mere *gas*), each with its colour, its default capacity and its own tank in the header: a tank on its feet with its gauge for oil and propane, a silo for pellets, a cistern for rainwater
- **Septic tank** (`tank_type: septic`): buried in the garden under the house's wall, its two lids on the lawn, the sludge at the bottom and the liquid above it (its surface sways), the dashed « full » line turning red near full; the **days to emptying**, the **runway to full** with the emptying company's delay (`delivery_days`) hatched from the « Book by » mark to full, its level, the water in a day and the day it was last emptied, the last 30 days of water into it, and two buttons: **Tank emptied** and **Book the emptying**
- **Septic tank without a level sensor**: its level estimated from the **water meter** (`water_meter`, the recorder's daily changes since `last_emptied`, less the meters of `exclude` such as a garden tap or a pool)
- **Gas bottles** (butane or propane, `bottles`): up to three bottles side by side in the header, each filled to its level, joined to the **changeover valve** whose indicator turns red once it has switched to the spare; a row per bottle (in service, spare or empty, its kilograms and share), the gas left in all of them, the **autonomy** and the day to swap the bottle in service. A bottle read in %, or weighed by a scale (`tare`, its empty weight, taken off); *Swap a bottle* once the valve is on the spare or a bottle is empty; a bottle whose sensor does not answer shows *Unavailable* and is left out of the gas left
- **The use**: a daily use sensor (`consumption`), else the recorder's daily statistics of the level over 30 days (a rise of more than 3 % of the tank is a refill, not a use); the integration's own days left (`days_left`, OilFox's) wins when set
- **Status**: good, order soon (the order day within 14 days), order now (at the reorder level, or the order day reached), almost empty (under 5 %); rainwater: good or running low
- **Illustrated header**: a place for each type — the oil tank in its cellar beside the boiler, the propane tank in the garden, the rainwater cistern under the gutter, the pellet silo and its stove, the gas bottles on the terrace, the septic tank buried in the garden — filled to its level, its gauge's needle at the level, the surface of a liquid swaying, a warning sign when it is time to order; the dark theme brings the night
- **Mini card**: the level as a ring around the badge, the state, the quantity and the days left (a septic tank: its level and the days to emptying); its zoom button opens the full card in place
- **Tap a number** to open the sensor's history
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

Any level, percentage or distance sensor works. Among the integrations that expose one:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/mopeka.png" alt="Mopeka" height="16"> | [Mopeka](https://www.home-assistant.io/integrations/mopeka/) (built in) | Propane tank gauges over Bluetooth |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/esphome.png" alt="ESPHome" height="16"> | [ESPHome](https://www.home-assistant.io/integrations/esphome/) (built in) | Ultrasonic or time-of-flight sensors (JSN-SR04T, VL53L0X…) |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/oilfox.png" alt="OilFox" height="16"> | [OilFox](https://github.com/chises/ha-oilfox) (Marketplace) | Heating oil level, days left and battery |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/smartoilgauge.png" alt="Smart Oil Gauge" height="16"> | [Smart Oil Gauge](https://github.com/bergb91-coder/ha-smartoilgauge) (Marketplace) | Heating oil level and percentage |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/images/zha.png" alt="ZHA" height="16"> | [ZHA](https://www.home-assistant.io/integrations/zha/) (built in) | Zigbee level sensors (Tuya radar and ultrasonic), also through Zigbee2MQTT |

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-tank-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-tank-card` — Type: **Dashboard**
3. Open **Tank Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-tank-card/ha-tank-card.js`.

### Manual

1. Download `ha-tank-card.js` and the `ha-tank-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-tank-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-tank-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
type: custom:tank-card
entity: sensor.oilfox_fill_level
capacity: 3000

# A pellet silo on a load cell, ordered at 30 % with a 10-day delivery
type: custom:tank-card
entity: sensor.pellet_silo_weight
tank_type: pellets
capacity: 3500
reorder_level: 30
delivery_days: 10

# A rainwater tank with an ultrasonic sensor 200 cm above its bottom
type: custom:tank-card
entity: sensor.rain_tank_distance
tank_type: water
capacity: 5000
height: 200

# Two butane bottles on a changeover valve, the one in service first
type: custom:tank-card
bottles:
  - sensor.gas_bottle_1_level
  - sensor.gas_bottle_2_level
bottle_size: 13
changeover: binary_sensor.gas_changeover_valve

# A septic tank read from the water meter, less the garden tap, reset by a date helper
type: custom:tank-card
tank_type: septic
water_meter: sensor.water_meter
exclude:
  - sensor.garden_tap
last_emptied: input_datetime.septic_emptied
book_action: script.book_septic_emptying
capacity: 4000
delivery_days: 7

# Two lines on a phone dashboard
type: custom:tank-mini-card
entity: sensor.propane_tank_level
capacity: 500
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | the first tank level found | The level sensor: %, a volume, a mass, or the distance from the top of the tank to the surface |
| `title` | string | the tank type | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the quantity and the days left under the title |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `tank_type` | string | from the sensor | Both: `oil`, `propane`, `water`, `pellets` or `septic` |
| `capacity` | number | `1500` (oil), `500` (propane), `5000` (water), `3000` (pellets, septic) | Both: litres, or kilograms for pellets |
| `height` | number | | Both: the tank's height (cm), for a distance sensor |
| `reorder_level` | number | `25` | The level (%) at which to order |
| `delivery_days` | number | `7` | Days between the order and the delivery (a septic tank: between booking the emptying and the truck coming) |
| `consumption` | string | | A sensor of the use per day (else from the level's history) |
| `days_left` | string | | The integration's own days left (OilFox) |
| `bottles` | list | | Gas bottles: their level sensors (% or kg), the one in service first (at most three); replaces `entity` |
| `bottle_size` | number | `13` | Gas bottles: kilograms of gas in a full bottle (13 for butane, 10.5 or 11 for propane) |
| `tare` | number | `0` | Gas bottles: the empty bottle's weight (kg), taken off a scale that weighs the whole bottle |
| `changeover` | string | | Gas bottles: the changeover valve's sensor, `on` once it has switched to the spare bottle (else the first bottle with gas is in service) |
| `water_meter` | string | | Both: septic tank without a level sensor, the house's water meter (`device_class: water`, with statistics) |
| `exclude` | list | | Both: septic tank, meters of water that does not go into it (garden tap, pool), taken off `water_meter` — YAML only |
| `last_emptied` | string | | Both: septic tank, when it was last emptied: an `input_datetime`, an `input_button` or `button` (its last press), a date or timestamp sensor, or a date (`2026-03-18`) |
| `book_action` | string | | Septic tank: a script run by « Book the emptying » |
| `show_history` | boolean | `true` | The last 30 days |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the liquid's surface sways. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

| Heating oil | Order soon | Pellets, order now |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-oil.png" alt="Heating oil" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-oil_soon.png" alt="Order soon" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-pellets.png" alt="Pellets, order now" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-oil-dark.png" alt="Heating oil, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-oil_soon-dark.png" alt="Order soon, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-pellets-dark.png" alt="Pellets, order now, dark" width="400"> |

| Propane | Rainwater (distance sensor) | Almost empty |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-propane.png" alt="Propane" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-water.png" alt="Rainwater" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-empty.png" alt="Almost empty" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-propane-dark.png" alt="Propane, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-water-dark.png" alt="Rainwater, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-empty-dark.png" alt="Almost empty, dark" width="400"> |

| No history yet | Narrow |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-history.png" alt="No history yet" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-history-dark.png" alt="No history yet, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-narrow-dark.png" alt="Narrow, dark" width="300"> |

| Gas bottles | Valve on the spare |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-bottles.png" alt="Gas bottles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-bottles_swap.png" alt="Gas bottles, valve on the spare" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-bottles-dark.png" alt="Gas bottles, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-bottles_swap-dark.png" alt="Gas bottles, valve on the spare, dark" width="400"> |

| Septic tank | Nearly full, book now |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic.png" alt="Septic tank" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic_full.png" alt="Septic tank, nearly full" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic-dark.png" alt="Septic tank, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic_full-dark.png" alt="Septic tank, nearly full, dark" width="400"> |

**Liquid animation**: the surface of a liquid sways a little in the tank (pellets do not move; still with `animations: false`, or when the system asks for reduced motion).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-liquid.gif" alt="Liquid animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-liquid-dark.gif" alt="Liquid animation, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic.gif" alt="Septic tank animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-septic-dark.gif" alt="Septic tank animation, dark" width="400"> |

### Tank mini

| Heating oil | Pellets, order now | Zoomed in | Gas bottles |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-oil.png" alt="Mini, heating oil" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-pellets.png" alt="Mini, pellets" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-zoom.png" alt="Mini, zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-bottles.png" alt="Mini, gas bottles" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-oil-dark.png" alt="Mini, heating oil, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-pellets-dark.png" alt="Mini, pellets, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-bottles-dark.png" alt="Mini, gas bottles, dark" width="320"> |

| Septic tank | Septic tank, nearly full |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-septic.png" alt="Mini, septic tank" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-septic_full.png" alt="Mini, septic tank nearly full" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-septic-dark.png" alt="Mini, septic tank, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-tank-card/main/screenshots/tank-mini-septic_full-dark.png" alt="Mini, septic tank nearly full, dark" width="320"> |

## How it works

- **Tank**: `entity`, else the first sensor named like a tank level (*tank*, *cuve*, *silo*, *OilFox*, *Mopeka*, *level*…) in %, L, m³, gal, kg, t, cm or mm (exactly), not a battery or a signal
- **Level**: % as is; a volume or a mass against `capacity`; a distance from the top against `height` (the air above the surface)
- **Use**: `consumption`, else the average daily fall of the level over the last 14 days without a refill, from the recorder's daily means (`recorder/statistics_during_period`, period `day`) over 31 days, fetched at first, every hour and on a new day; the level sensor needs a `state_class` for the recorder to keep its statistics
- **Gas bottles**: each reading as kilograms of gas (a share of `bottle_size`, or a mass less `tare`); the use from all the bottles' daily statistics added up (a swapped bottle counts as a refill); the day to swap is when the bottle in service is empty at that use
- **Days left**: `days_left`, else the quantity left divided by the use
- **Order by**: the earlier of the day the delivery time before the tank is empty and the day the level reaches `reorder_level`; no order for rainwater
- **Refresh**: the card redraws on each change of its sensors; the level's history is fetched again every hour and on a new day
- **Septic tank**: a level sensor if there is one (`entity`), else the litres the water meter counted since the tank was last emptied (the recorder's daily `change` statistics of `water_meter` in L, less those of `exclude`, from the day of `last_emptied` in Home Assistant's time zone) against `capacity`; the water in a day is `consumption`, else the average of the last 14 days; the days to emptying are the room left divided by it, « Book by » is `delivery_days` before full
- **Read only**, but for a septic tank's buttons: **Tank emptied** sets `last_emptied` to today (an `input_datetime`, through `input_datetime.set_datetime`) or presses it (an `input_button` or a `button`), **Book the emptying** runs `book_action` (`script.turn_on`)

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-tank-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock tanks into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-tank-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `ha-tank-card.js` and its translation files

## Translations

The card auto-detects the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-tank-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
