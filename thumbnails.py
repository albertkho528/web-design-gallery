"""Generate local WebP previews with ImageMagick, leaving original captures intact."""
from pathlib import Path
from subprocess import run
import json
import sys

for manifest in Path('site/variants').glob('*/manifest.json'):
    if sys.argv[1:] and manifest.parent.name not in sys.argv[1:]:
        continue
    item = json.loads(manifest.read_text())
    item['thumbs'] = {}
    for kind in ('desktop', 'mobile', 'interior'):
        if not item.get(kind):
            continue
        original = manifest.parent / item[kind]
        assert original.resolve().parent == manifest.parent.resolve()
        dest = manifest.parent / ('thumb-' + kind + '.webp')
        run(['magick', str(original), '-thumbnail', '420x900>' if kind=='mobile' else '780x>',
             '-gravity', 'North', '-crop', '420x900+0+0' if kind=='mobile' else '780x620+0+0',
             '+repage', '-strip', '-quality', '84', str(dest)], check=True)
        item['thumbs'][kind] = dest.name
    manifest.write_text(json.dumps(item, ensure_ascii=False, indent=2)+'\n')
