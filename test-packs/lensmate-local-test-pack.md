# LensMate local test pack

For your local machine. No secrets needed. Hardware timing pending owner update.

## 1. Clone
```bash
git clone https://github.com/varunjakkampudi-tech/lensmate-ai-spectacles.git
cd lensmate-ai-spectacles
git checkout main
```
Expected: main = develop = c1b9196 (or later synced commit).

## 2. Install + full tests
Node 20+ required. No npm dependencies to install.
```bash
node --version
npm run check
npm run test:firmware
```
Expected: 344/344 JS tests pass; firmware host suites 0 failures (libsodium/libopus glue may skip with clear reason if headers absent).

## 3. Phone PWA simulator
```bash
npm run prototype:phone
```
Open http://localhost:4173
Checklist:
- [ ] Theme A Swiss instrument screens load, no errors
- [ ] Capture/choose photo, ask question, quick prompts work
- [ ] Simulated pairing/battery/mic-mute/private-audio toggles labelled simulated
- [ ] Mute ON → question refused before capture
- [ ] Private audio disconnect → text only, never phone speaker
- [ ] Remember this → save, search, recall, delete memory
- [ ] Bus question without reliable data → refuses confirmation
- [ ] No capture light anywhere

## 4. Broker mock (no key)
```bash
npm run broker
curl http://localhost:8787/health
```
Expected: health OK, no secrets. Real OpenRouter key stays in secure storage — never paste into repo/.env committed files.

## 5. Troubleshooting
- Port busy: stop other process or change port per README
- Node old: install Node 20 LTS
- Tests fail: copy exact failing test name + output to Muse; do not edit code to force pass
- PWA stale: hard refresh / clear site data (service worker cache)

## Honest limits
Local pass proves software only. Physical glasses, BLE link, camera/audio quality, battery/heat/fit remain unproven until hardware assembly + acceptance.
