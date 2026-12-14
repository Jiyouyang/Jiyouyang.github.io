"""Build the two GitHub Pages subdirectories from the maintained site pages."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EDITIONS = ('no-glass', 'liquid-glass')
LOCAL_SCRIPTS = ('theme-effects.js', 'resource-catalog.js')
PAGES = sorted(path.name for path in ROOT.glob('*.html'))
SHARED_ASSET_VERSION = '20261205-sharedexperience'
EDITION_LIST_VERSION = '20261208-card-actions'
NO_GLASS_CACHE_VERSION = '20261212-dock-navigation'
LOCAL_PAGES = re.compile(r"""(?<=['"])/(?=(?:%s)(?:[?#'"]))""" %
                         '|'.join(map(re.escape, PAGES + ['sw.js', 'site.webmanifest'])))


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def build(edition, *, check=False):
    changed = []
    prefix = f'/{edition}'
    target = ROOT / edition

    def write(path, content):
        output = target / path
        data = (content.rstrip("\n") + "\n").encode('utf-8')
        if output.is_symlink():
            raise ValueError(f'Refusing to overwrite symlink: {output}')
        if output.is_file() and output.read_bytes() == data:
            return
        changed.append(output.relative_to(ROOT))
        if not check:
            output.parent.mkdir(parents=True, exist_ok=True)
            output.write_bytes(data)

    def localize(text):
        return LOCAL_PAGES.sub(prefix + '/', text)

    for name in PAGES:
        page = localize(read(name)).replace('href="/"', f'href="{prefix}/"')
        page = page.replace('<html ', f'<html data-edition="{edition}" ', 1)
        for script in LOCAL_SCRIPTS:
            url = f'/scripts/{script}?'
            page = page.replace(url, prefix + url)
        page = re.sub(r'(/scripts/site-style\.js\?v=)[\w-]+',
                      rf'\g<1>{SHARED_ASSET_VERSION}', page)
        styles = f'<link rel="stylesheet" href="/styles/themes/jyos/edition-list.css?v={EDITION_LIST_VERSION}">'
        glass_link = r'<link rel="stylesheet" href="/styles/themes/liquid-glass\.css[^\n]+'
        page, count = re.subn(glass_link,
                              lambda match: styles + ('\n' + match[0] if edition == 'liquid-glass' else ''),
                              page)
        if count != 1:
            raise ValueError(f'Missing glass stylesheet link in {name}')
        if edition == 'no-glass':
            page = re.sub(r'^<script [^\n]* data-jy-glass-effects></script>\n', '', page, flags=re.MULTILINE)
        write(name, page)

    for name in LOCAL_SCRIPTS:
        path = 'scripts/' + name
        write(path, localize(read(path)))

    manifest = json.loads(read('site.webmanifest'))
    manifest['scope'] = prefix + '/'
    manifest['start_url'] = prefix + '/index.html'
    for shortcut in manifest['shortcuts']:
        shortcut['url'] = prefix + shortcut['url']
    write('site.webmanifest', json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')

    # Keep service worker scopes and cache cleanup independent across editions.
    cache_prefix = f'jyedition-{edition}-'
    worker = localize(read('sw.js')).replace("const PAGES = ['/',", f"const PAGES = ['{prefix}/',")
    worker = re.sub(r"const VERSION = 'jy-([^']+)';",
                    lambda match: f"const VERSION = '{cache_prefix}{match[1] if edition == 'liquid-glass' else NO_GLASS_CACHE_VERSION}';",
                    worker)
    worker = worker.replace("key.startsWith('jy-')", f"key.startsWith('{cache_prefix}')")
    worker = worker.replace(r'\/(?:styles|scripts|assets)\/', rf'\/(?:{edition}\/)?(?:styles|scripts|assets)\/')
    worker = worker.replace(r'\/(assets|styles|scripts)\/', rf'\/(?:{edition}\/)?(?:assets|styles|scripts)\/')
    if edition == 'no-glass':
        worker = re.sub(r'^    assets\.add\(.* // glass-only\n', '', worker, flags=re.MULTILINE)
    write('sw.js', worker)

    # Only prune pages previously generated for this edition.
    header = f'<!doctype html>\n<html data-edition="{edition}" '.encode('utf-8')
    for output in sorted(target.glob('*.html')):
        if output.name in PAGES or output.is_symlink():
            continue
        with output.open('rb') as source:
            generated = source.read(len(header)) == header
        if generated:
            changed.append(output.relative_to(ROOT))
            if not check:
                output.unlink()
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true',
                        help='Report missing, outdated or obsolete outputs without writing files.')
    args = parser.parse_args()
    changed = []
    for edition in EDITIONS:
        changed.extend(build(edition, check=args.check))
    if args.check and changed:
        print(*changed, sep='\n')
        raise SystemExit('Editions out of sync. Run python tools/build-editions.py')
    print(f'{len(EDITIONS)} editions, {len(PAGES)} pages each. Updated {len(changed)} files.')


if __name__ == '__main__':
    main()
