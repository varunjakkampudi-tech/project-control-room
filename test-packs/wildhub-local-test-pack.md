# WILDHUB — Local Test Pack

## Setup (Windows/macOS/Linux)
```bash
git clone https://github.com/varunjakkampudi-tech/wildhub-gym-website.git
cd wildhub-gym-website
git checkout develop
npm ci
npm run dev
```
Open the printed local URL (usually http://localhost:5173/).

## Full checks
```bash
npm run check        # typecheck, lint, 90 tests, build, validator
npm run test:visual  # geometry + screenshot regression (needs Chrome)
npm run test:a11y    # axe WCAG, keyboard, zoom
npm run test:e2e     # enquiry handoffs intercepted, no message sent
```

## Manual checklist — expected results
- Hero: TRAIN WILD / STAY CONSISTENT fits, ₹2,000/month visible, CTA one line mobile
- Training filters: all 6 zones filter correctly
- Gallery: lightbox opens, arrows/Escape/swipe, captions clean, Maps link works
- Membership: ₹2,000 focal, chips short, trial chip preselects Trial visit
- Enquiry: each interest changes fields/label; submit opens WhatsApp with prepared message (do not send)
- BMI: 170cm + 72.2kg → 25.0 Healthy; reset clears result
- Sticky bar mobile: Call / Chat / Directions
- No AI-disclosure wording anywhere; humans.txt clean

## Troubleshooting
- Formatting fails on Windows: pull latest (LF enforced via .gitattributes), `git config core.autocrlf false`, re-clone if needed
- Chrome not found for visual tests: set CHROME_PATH to chrome.exe path
- Port busy: `npm run dev -- --port 5174`
- Node version: use Node 22 LTS
