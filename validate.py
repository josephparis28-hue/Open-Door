from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote, parse_qs
from html.parser import HTMLParser
import os, re, json, hashlib
root=Path(__file__).resolve().parent
base=os.environ.get('SITE_PATH','/Open-Door')+'/'
origin='https://local.invalid'
errors=[]; count=0
topics_path=root/"data/contact-topics.json"
valid_topics={t["id"] for g in json.loads(topics_path.read_text(encoding="utf-8")) for t in g["topics"]} if topics_path.exists() else None
class Parser(HTMLParser):
    def __init__(self): super().__init__(); self.refs=[]; self.ids=set(); self.duplicates=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get('id'):
            if a['id'] in self.ids: self.duplicates.add(a['id'])
            self.ids.add(a['id'])
        for k in ('href','src','poster'):
            if a.get(k): self.refs.append(a[k])
pages={}
for p in root.rglob('*.html'):
    parser=Parser(); parser.feed(p.read_text(encoding='utf-8')); pages[p]=parser
for p,parser in pages.items():
    for duplicate in sorted(parser.duplicates): errors.append(f"{p.relative_to(root)}: duplicate ID {duplicate}")
    for ref in parser.refs:
        u=urlsplit(urljoin(origin+base+p.relative_to(root).as_posix(),ref))
        if u.netloc!='local.invalid' or u.scheme!='https': continue
        count+=1
        if valid_topics is not None and "/contact/" in u.path:
            params=parse_qs(u.query)
            for topic in params.get("topic",[])+params.get("prayerTopic",[]):
                if topic not in valid_topics: errors.append(f"{p.relative_to(root)}: unknown contact topic {topic}")
        if not u.path.startswith(base): errors.append(f'{p.name}: outside base {ref}'); continue
        dest=root/unquote(u.path[len(base):]); dest=dest/'index.html' if dest.is_dir() else dest
        if not dest.is_file(): errors.append(f'{p.relative_to(root)}: missing {ref}')
        elif dest.suffix in ('.css', '.js') and 'v' in parse_qs(u.query):
            expected = hashlib.sha256(dest.read_bytes()).hexdigest()[:12]
            if parse_qs(u.query)['v'] != [expected]:
                errors.append(f'{p.relative_to(root)}: stale asset version {ref}; run node build-seo.js')
        elif u.fragment and dest in pages and unquote(u.fragment) not in pages[dest].ids: errors.append(f'{p.relative_to(root)}: missing anchor {ref}')
for ref in re.findall(r'url\([\'\"]?([^\)\'\"]+)',(root/'styles.css').read_text(encoding='utf-8')):
    if ref.startswith('assets/') and not (root/ref).is_file(): errors.append(f'CSS missing {ref}')
print(f'Checked {len(pages)} HTML files and {count} internal references')
if errors: raise SystemExit('\n'.join(errors))
