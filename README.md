# KTAS & GS Meters

A small cockpit enhancement addon for **GeoFS** that adds two realistic, mechanical-style speed counters above the aircraft's airspeed indicator.

The addon displays **True Airspeed (KTAS)** and **Ground Speed (GS)** using rolling mechanical digits, designed to blend naturally with GeoFS's existing cockpit instruments.

## Features

- **Dual Speed Counters:** Displays KTAS and GS simultaneously.
- **Realistic Mechanical Design:** Two round instrument plates with metallic bezels, four screws, labels, and rolling digit displays.
- **Live Speed Readings:** Retrieves true airspeed and ground speed directly from GeoFS.
- **Rolling Digits:** Mechanical-style rolling numbers that respond to changes in speed.
- **Frame-by-Frame Updates:** Updates on every screen frame without additional smoothing.
- **Responsive Positioning:** Automatically scales and positions the counters relative to the airspeed indicator.
- **Instrument Layer Integration:** Respects the instrument panel's layering, visibility, and interaction behaviour.
- **Translucent Instrument Support:** Adapts its appearance to GeoFS's translucent instrument setting.
- **Automatic Replacement:** Running the script again replaces the previous instance.

## Installation

KTAS & GS Meters is currently available in two formats:

- **Tampermonkey Userscript**
- **Bookmarklet**

### Option 1: Tampermonkey

#### Steps

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension.
2. Open the Tampermonkey dashboard.
3. Create a new userscript.
4. Copy the complete contents of `ktas-gs-meters.user.js`.
5. Replace the default template with the copied code.
6. Save the userscript.
7. Open or reload [GeoFS](https://www.geo-fs.com/).

The two speed counters should appear above the airspeed indicator.

### Option 2: Bookmarklet

#### Steps

1. Make sure your browser's bookmarks bar is visible.
2. Create a new bookmark.
3. Name it **KTAS & GS Meters**.
4. Copy the complete bookmarklet code.
5. Paste the code into the bookmark's URL or address field.
6. Save the bookmark.
7. Open GeoFS and click the **KTAS & GS Meters** bookmark.

The counters should appear above the airspeed indicator.

**Note:** The bookmarklet code must be pasted into the bookmark's URL field, not its name field. Make sure the `javascript:` prefix is retained.

## Instruments

### KTAS – True Airspeed

Displays the aircraft's true airspeed in knots, accounting for atmospheric conditions.

### GS – Ground Speed

Displays the aircraft's speed relative to the ground in knots.

Both counters use four-digit mechanical-style displays.

## Configuration

The following parameters can be adjusted at the beginning of the userscript:

| Setting | Default Value |
|---|---|
| Plate size | 32% of airspeed gauge width |
| Left position | 0.52 |
| Right position | 0.53 |
| Vertical position | 0.4 |
| Translucency | 70% |

Changing these values allows the counters to be repositioned and resized.

## Compatibility & Limitations

- The addon is designed for GeoFS.
- Its positioning is tied to the airspeed indicator's location in the page.
- Aircraft with different instrument layouts may require an adjustment to the gauge selector.
- The counters hide automatically if the airspeed gauge cannot be located.
- If speed data is unavailable, the corresponding counter dims and displays `0000`.
- The addon currently supports installation through Tampermonkey only.

## License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.
