"""Check local HTML references in all published editions without contacting third parties."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://jiyouyang.github.io/'


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.name = file.relative_to(ROOT).as_posix()
        self.ids = set()
        self.links = []
        self.errors = []
        self.feed(file.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                self.errors.append(f"duplicate ID {attrs['id']}")
            self.ids.add(attrs['id'])
        if attrs.get('target') == '_blank' and 'noopener' not in attrs.get('rel', '').split():
            self.errors.append(f"missing noopener on {attrs.get('href')}")
        for key in ('href', 'src'):
            if key in attrs:
                url = urljoin(ORIGIN + self.name, attrs[key])
                if url.startswith(ORIGIN):
                    self.links.append(urlsplit(url))


def main():
    files = (file for edition in ('.', 'liquid-glass', 'no-glass')
             for file in sorted((ROOT / edition).glob('*.html')))
    pages = {file: Page(file) for file in files}
    errors = []
    for page in pages.values():
        for url in page.links:
            target = ROOT / unquote(url.path).lstrip('/')
            if target.is_dir():
                target = target / 'index.html'
            if not target.is_file():
                page.errors.append(f'missing file {url.path}')
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                page.errors.append(f'missing anchor {url.path}#{url.fragment}')
        errors.extend(f'{page.name}: {msg}' for msg in page.errors)
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'PASS {len(pages)} pages, {sum(len(page.links) for page in pages.values())} references')


if __name__ == '__main__':
    main()
