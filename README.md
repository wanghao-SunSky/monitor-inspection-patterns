# Monitor inspection patterns

Ten offline 1920 × 1080 PNGs for checking a display during its return window. Copy [patterns](patterns) to a USB drive and open the files full screen. Start with the [five-minute checklist](RETURN-WINDOW-CHECKLIST.md).

![Broadcast-style geometry and color test card](patterns/broadcast.png)

| Files | What to look for |
| --- | --- |
| gray-5, gray-10, gray-20, gray-50 | Fixed bands, tint and faint outlines. Each RGB channel is 13, 26, 51 or 128 respectively. Percentages refer to encoded sRGB values, not measured light output. |
| black, white, red, green, blue | Bright, dark or stuck subpixels. Check the same spot on several backgrounds. |
| broadcast | Cropped edges, distorted circles, merged gray steps and scaling artifacts. The finest stripes are one pixel wide. Use 1:1 viewing for detail checks. |

The chart uses full-range RGB. It is a visual inspection aid, not a reference signal for setting broadcast video levels.

## Rebuild

Node.js 22 or later, no packages. The generator writes to patterns/ by default and accepts an optional output directory.

```sh
node scripts/generate-patterns.mjs
node --test tests/patterns.test.mjs
```

## Browser checks

For a screen without a USB port, open [CheckMyMonitor](https://checkmymonitor.com/) or follow the [used monitor walkthrough](https://checkmymonitor.com/used-monitor-test/). Recheck a faint outline with the [OLED blind test](https://checkmymonitor.com/oled-burn-in-test/) or isolate a dot with the [dead pixel test](https://checkmymonitor.com/dead-pixel-test/).

Static images cannot show timing or motion trails. Use the [refresh rate and frame jitter meter](https://checkmymonitor.com/refresh-rate-test/) and [ghosting test](https://checkmymonitor.com/monitor-ghosting-test/) for those.

[MIT](LICENSE)
