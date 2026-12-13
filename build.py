"""Assemble the site from src/ into two outputs:
dist/artifact.html  page body for a claude.ai artifact (the host adds <!doctype>, <head>, <body>)
dist/index.html     standalone page for any static host (GitHub Pages, Netlify, a USB stick).
index.html          the same standalone page at the repo root, which GitHub Pages serves."""
import json, pathlib
root = pathlib.Path(__file__).parent
src = root / 'src'
legacy = json.loads((src / 'legacy.json').read_text())
data = 'window.LEGACY=' + json.dumps(legacy, separators=(',', ':')) + ';\n'
for name in ('mock1.js', 'mock2.js', 'mock3.js', 'guides.js', 'guides_more.js', 'guides_diagrams.js'):
    data += (src / name).read_text() + '\n'
page = (src / 'template.html').read_text()
page = page.replace('/*CSS*/', (src / 'app.css').read_text()).replace('/*DATA*/', data).replace('/*APP*/', (src / 'app.js').read_text())
out = root / 'dist'
out.mkdir(exist_ok=True)
(out / 'artifact.html').write_text(page)
head = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
# the shared Stanley Studying sign-in and progress sync (standalone page only: the artifact has no /StanleyStudyingSection/)
head += '<script src="/StanleyStudyingSection/account.js" defer></script>\n'
standalone = head + page.replace('<div id="app"></div>', '</head>\n<body>\n<div id="app"></div>', 1) + '\n</body>\n</html>\n'
(out / 'index.html').write_text(standalone)
(root / 'index.html').write_text(standalone)  # served by GitHub Pages from the repo root
print('built', len(page) // 1024, 'KB')
