"""Run with python3 tests/check_site.py while serving the repo on 127.0.0.1:8000."""
import re
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urldefrag
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:8000/'
pages = ['index.html','services.html','specials.html','about.html','spa-packages.html']
targets = pages + ['index.html#contact']
directions = 'https://www.google.com/maps/dir/?api=1&destination=501+Fifth+Avenue%2C+New+York%2C+NY+10017'
embed = 'https://www.google.com/maps?q=501+Fifth+Avenue%2C+New+York%2C+NY+10017&z=14&output=embed'
seen = set()

def fetch(path):
    data = urlopen(BASE + path, timeout=5).read()
    path, _, version = path.partition('?v=')
    if version:
        assert sha256(data).hexdigest()[:10] == version, path
    assert data == (ROOT / path).read_bytes(), path
    seen.add(path)
    return data.decode() if path.endswith(('.html','.css')) else None

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links, self.assets, self.ids, self.nav = [], [], set(), []
        self.main_nav = False
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids
            self.ids.add(a['id'])
        if tag == 'iframe':
            assert 'width:100%' in a['style'] and int(a['height']) >= 320
            assert a['src'] == embed and a['title']
            return
        if tag == 'nav':
            self.main_nav = a.get('id') == 'navigation'
        if tag == 'a':
            self.links.append(a['href'])
            if self.main_nav:
                self.nav.append(a['href'])
        if tag == 'link':
            self.assets.append(a['href'])
        if 'src' in a:
            self.assets.append(a['src'])
        if 'srcset' in a:
            self.assets.extend(x.split()[0] for x in a['srcset'].split(','))

    def handle_endtag(self, tag):
        if tag == 'nav':
            self.main_nav = False

docs = {name:Page(fetch(name)) for name in pages}
for name, doc in docs.items():
    assert doc.nav == targets, name
    for link in doc.links:
        if link == directions:
            continue
        path, anchor = urldefrag(link)
        assert (path or name) in docs, link
        assert not anchor or anchor in docs[path or name].ids, link
    for asset in doc.assets:
        if asset in seen:
            continue
        content = fetch(asset)
        if asset.split('?')[0].endswith('.css'):
            for item in re.findall(r'url\((.*?)\)', content):
                fetch(urljoin(BASE+asset,item.strip("'\u0022"))[len(BASE):])
for path in ROOT.glob('assets/**/*'):
    if path.suffix in {'.svg','.jpg','.woff2'}:
        assert str(path.relative_to(ROOT)) in seen, path
print(len(seen),'HTTP resources verified;',sum(len(d.links) for d in docs.values()),'links checked')

for name, doc in docs.items():
    assert doc.links.count('spa-packages.html') == 2, name
packages = docs['spa-packages.html']
assert packages.links.count('index.html#booking') == 6
assert '#packages' in packages.links
assert len([path for path in packages.assets if path.startswith('assets/images/spa-packages/')]) == 4

map_pages = {'index.html', 'about.html'}
for page in map_pages:
    assert directions in docs[page].links
for page in pages:
    source = (ROOT / page).read_text()
    assert 'Thyme and Stone' in source
    assert '501 Fifth Avenue, 20th Floor<br>Suites 2001 &amp; 2007<br>New York, NY 10017' in source
    assert source.count('<iframe') == int(page in map_pages)
