# Monitor inspection patterns

13 offline PNGs, 1920 × 1080, 8-bit RGB. Copy [patterns](patterns) to a USB drive or download the [ZIP](https://github.com/wanghao-SunSky/monitor-inspection-patterns/releases/download/v1.1.0/monitor-inspection-patterns-v1.1.0.zip). Start with the [five-minute checklist](RETURN-WINDOW-CHECKLIST.md).

Use full screen for uniformity checks. For stripes and text, use one image pixel per display pixel. Turn off fit-to-window scaling and use full-range RGB.

![Geometry and color test card](patterns/broadcast.png)

| PNG stem | Inspection |
| --- | --- |
| gray-5, gray-10, gray-20, gray-50 | Look for fixed bands, tint or faint outlines. Each channel is 13, 26, 51 or 128 respectively, in encoded sRGB. |
| black, white, red, green, blue | Check a suspect pixel against each background. |
| broadcast | Check edge cropping, circle shape, grayscale steps and stripe separation. |
| 11-white-screen-clean | White (255) with four 1 px corner marks inset 16 px. Compare corner shading with the center. Use white.png for a completely unmarked field. |
| 12-contrast-gamma-22 | Step back until the stripes blend. At gamma 2.2 the solid patches (136, 186, 224) should approximately match their surrounds (25%, 50%, 75% white). Below, check which adjacent steps merge in 0–15 and 240–255. |
| 13-text-clarity-subpixel | Compare vertical and horizontal lines at 1 px and 2 px. Check both text polarities for halos, then compare red, green and blue strokes for color bleed. |

## Browser checks

[CheckMyMonitor](https://checkmymonitor.com/) runs these checks locally without uploading screen content.

| Tool | Check |
| --- | --- |
| [Used monitor](https://checkmymonitor.com/used-monitor-test/) | Return-window inspection sequence |
| [Dead pixels](https://checkmymonitor.com/dead-pixel-test/) | Dots that persist across colors |
| [OLED burn-in](https://checkmymonitor.com/oled-burn-in-test/) | Persistent outlines on gray fields |
| [White screen](https://checkmymonitor.com/white-screen-test/) | Dust, tint and corner shading |
| [Backlight bleed](https://checkmymonitor.com/backlight-bleed-test/) | Bright edges on a black field |
| [Black level](https://checkmymonitor.com/black-level-test/) | Near-black separation |
| [Contrast and gamma](https://checkmymonitor.com/contrast-gamma-test/) | Stripe matching and clipping |
| [Color banding](https://checkmymonitor.com/color-banding-test/) | Abrupt transitions in gradients |
| [Text clarity](https://checkmymonitor.com/text-clarity-test/) | Fine strokes and color fringes |
| [Refresh rate](https://checkmymonitor.com/refresh-rate-test/) | Frame intervals and jitter |
| [144 Hz](https://checkmymonitor.com/144hz-test/) | Browser cadence against a 144 Hz target |
| [Ghosting](https://checkmymonitor.com/monitor-ghosting-test/) | Trails behind moving objects |
| [Touch screen](https://checkmymonitor.com/touch-screen-test/) | Gaps in touch tracking |

## Browser Extension

The [Firefox Add-on](https://addons.mozilla.org/en-US/firefox/addon/checkmymonitor/) measures browser frame rate and frame jitter locally. It requests no permissions.

## Rebuild and verify

Node.js 22 or later, no packages. Pass an optional output directory to the generator to keep the originals.

```sh
node scripts/generate-patterns.mjs
node --test tests/patterns.test.mjs
```

To verify the release, place SHA256SUMS.txt alongside the ZIP, extract the ZIP there and run `shasum -a 256 -c SHA256SUMS.txt`.

[MIT](LICENSE)
