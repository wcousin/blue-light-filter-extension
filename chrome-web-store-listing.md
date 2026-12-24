# Chrome Web Store listing

The name and summary come from `_locales/*/messages.json` inside the uploaded package. Everything else is entered in the Developer Dashboard.

| Dashboard field | Source |
| --- | --- |
| Description, one per language | `store/descriptions/*.txt` |
| Screenshots, in number order | `store/images/screenshot-*.png` |
| Small promo tile (440x280) | `store/images/promo-small-440x280.png` |
| Marquee promo tile (1400x560) | `store/images/promo-marquee-1400x560.png` |

Search terms to track: "blue light filter", "blue light blocker", "eye protection", "warm screen", "screen tint", "eye strain".
Positions on 2026-12-24, before v3.2: #7, #8, #10, and not in the first 10 for the last three.

## Permission justifications
- **storage**: Saves the on/off state, intensity, schedule and whether the setup note has been shown.
- **Access to all sites (content script)**: The filter is a tinted layer added to each page, so it has to run on every page the user visits. It doesn't read or send page content.
