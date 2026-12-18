# Training — Local Test Pack

## Clone and serve
```bash
git clone https://github.com/varunjakkampudi-tech/training.git
cd training
git checkout develop
python3 -m http.server 8000
```
Open http://localhost:8000/

## Verify commands
```bash
python3 -B examples/check_training.py
python3 -B -m unittest discover -s examples -p "test_*.py"
node --test examples/*capstone*.test.mjs
```
Expected: validator PASS 34/34, Python tests OK, Node capstones pass.

## Manual checklist
- [ ] Home loads, Theme A navy/teal, hero title visible, search/filter works
- [ ] Open 3 courses (JavaScript, Kafka, AWS): H1 visible, sidebar lessons, position wording
- [ ] Code blocks readable, copy button works, Previous/Next work
- [ ] Practice / Interview / Syllabus pages load
- [ ] Mobile width (DevTools 390px): drawer opens, no horizontal scroll
- [ ] Keyboard only: Tab order visible focus, Enter opens lessons

## Troubleshooting
- Port busy: use 8001
- Blank catalog: serve over http, not file:// (courses.json fetch)
- Stale page: hard refresh Ctrl+Shift+R
- Python tests slow: normal, ~3 minutes
