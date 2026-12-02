"""Build the self-contained static CV and optional portable exports (standard library only)."""
from pathlib import Path
import argparse
import json
import re
import zipfile

script_directory = Path(__file__).resolve().parent
project = script_directory.parent if script_directory.name == 'scripts' else script_directory
parser = argparse.ArgumentParser()
parser.add_argument('--exports', type=Path)
args = parser.parse_args()
src = project / 'src'
data = json.loads((src / 'content.json').read_text(encoding='utf-8'))
translations = json.loads((src / 'i18n.json').read_text(encoding='utf-8'))
page = (src / 'index.template.html').read_text(encoding='utf-8')
css = (src / 'styles.css').read_text(encoding='utf-8')
js = (src / 'app.js').read_text(encoding='utf-8')

def json_script(value, identifier):
    encoded = json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    return '<script type="application/json" id="' + identifier + '">' + encoded + '</script>'

page = page.replace('<!-- INLINE_STYLES -->', '<style>\n' + css + '\n</style>')
page = page.replace('<!-- INLINE_DATA -->', json_script(data, 'cv-data'))
page = page.replace('<!-- INLINE_TRANSLATIONS -->', json_script(translations, 'cv-translations'))
page = page.replace('<!-- INLINE_APP -->', '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
assert '<!-- INLINE_' not in page
assert not re.search(r'<script[^>]+src=', page)
assert not re.search(r'<link[^>]+stylesheet', page)
assert '<iframe' not in page and 'application/pdf;base64' not in page
dist = project / 'dist'
dist.mkdir(exist_ok=True)
(dist / 'index.html').write_text(page, encoding='utf-8')
if (project / 'index.html').is_file():
    (project / 'index.html').write_text(page, encoding='utf-8')

result = {'html': str(dist / 'index.html'), 'bytes': len(page.encode()), 'publications': len(data['publications']), 'students': len(data['students'])}
if args.exports:
    out = args.exports.resolve()
    out.mkdir(parents=True, exist_ok=True)
    html = out / 'Vasil_Kozov_CV_Timeline_v3.html'
    html.write_text(page, encoding='utf-8')
    archive_path = out / 'Vasil_Kozov_CV_Timeline_v3.zip'
    with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        archive.writestr('index.html', page)
        archive.write(project / 'README.md', 'README.md')
        for file in sorted(src.iterdir()):
            if file.is_file():
                archive.write(file, 'src/' + file.name)
        archive.write(Path(__file__), 'build.py')
    with zipfile.ZipFile(archive_path) as archive:
        assert archive.testzip() is None
        assert archive.read('index.html') == html.read_bytes() == (dist / 'index.html').read_bytes()
        assert all(not name.startswith('/') and '..' not in Path(name).parts for name in archive.namelist())
    result.update(zip=str(archive_path), zip_bytes=archive_path.stat().st_size, standalone=str(html))
print(json.dumps(result))
