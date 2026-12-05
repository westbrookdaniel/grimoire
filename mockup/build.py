"""Inline the locked art + Monogram into one self-contained mockup page."""
import base64, pathlib
root = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((root / p).read_bytes()).decode()
html = (root / 'src.html').read_text()
html = html.replace('__FONT__', b64('fonts/monogram.ttf')).replace('__ART__', b64('../art/concepts/locked/concept.png'))
(root / 'index.html').write_text(html)
print('wrote index.html', len(html) // 1024, 'KB')
