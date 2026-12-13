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
head = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%23b0476a%22/%3E%3Cg transform=%22translate(4 4)%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%222.1%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M9.2 18h5.6M10.2 21h3.6%22/%3E%3Cpath d=%22M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.6.5.9 1.1.9 1.9v.1h5.6v-.1c0-.8.3-1.4.9-1.9A6.2 6.2 0 0 0 12 2.8z%22/%3E%3Cpath d=%22M12 15.9v-4.4l-1.8-1.8M12 11.5l1.8-1.8%22/%3E%3C/g%3E%3C/svg%3E">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
# the shared Stanley Studying sign-in and progress sync (standalone page only: the artifact has no /StanleyStudyingSection/)
head += '<script src="/StanleyStudyingSection/account.js" defer></script>\n'
standalone = head + page.replace('<div id="app"></div>', '</head>\n<body>\n<div id="app"></div>', 1) + '\n</body>\n</html>\n'
(out / 'index.html').write_text(standalone)
(root / 'index.html').write_text(standalone)  # served by GitHub Pages from the repo root
print('built', len(page) // 1024, 'KB')
