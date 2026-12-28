#!/usr/bin/env python3
"""Phase-4 (v301, 29 Dec 2026) apply: point 16-18 ke deterministic hisse.
Chalao staging root se: python3 tools/phase4-apply.py
Dobara chalane par idempotent hai (toggle pehle se ho to chhod deta hai).
Push/card is script ka kaam nahi hai."""
import glob, os, re, datetime

ROOT = os.path.join(os.path.dirname(__file__), '..')
os.chdir(ROOT)
changed = []

def write(path, text):
    old = open(path, encoding='utf8').read() if os.path.exists(path) else None
    if old != text:
        open(path, 'w', encoding='utf8').write(text)
        changed.append(path)
    return old != text

# ---------- 16) Paper + CA SEO page: jawab toggle ke peeche ----------
# Pehle: sahi option bold + "— सही उत्तर" khula, vyakhya khuli.
# Ab: option saade, jawab+vyakhya <details> me — student pehle khud soche.
# Text DOM me rehta hai, isliye SEO/indexing par asar nahi.
toggle_pages = toggle_q = 0
for path in sorted(glob.glob('paper/*.html') + glob.glob('current-affairs/*.html')):
    s = open(path, encoding='utf8').read()
    if 'ans-reveal' in s:
        continue
    orig = s
    # har sample section alag sambhalo taaki sahi jawab usi section me jaye
    def fix_section(m):
        global toggle_q
        sec = m.group(0)
        cm = re.search(r'<li style="font-weight:700">(.*?) — सही उत्तर</li>', sec)
        em = re.search(r'<p><b>व्याख्या:</b> (.*?)</p>', sec, flags=re.S)
        if not cm or not em:
            return sec
        ans, expl = cm.group(1), em.group(1)
        sec = sec.replace(cm.group(0), '<li>' + ans + '</li>')
        details = ('<details class="ans-reveal"><summary>उत्तर देखें / Reveal Answer</summary>'
                   '<p class="ans-line"><b>सही उत्तर:</b> ' + ans + '</p>'
                   '<p><b>व्याख्या:</b> ' + expl + '</p></details>')
        sec = sec.replace(em.group(0), details)
        toggle_q += 1
        return sec
    s = re.sub(r'<section class="panel" style="margin-top:14px"><h3>नमूना प्रश्न.*?</section>',
               fix_section, s, flags=re.S)
    # Hindi spacing: "112 मिनट , गलत" jaisi galti (space pehle, comma baad)
    s = re.sub(r' (मिनट|प्रश्न|अंक) ,', r' \1,', s)
    s = s.replace('style.css?v224', 'style.css?v=301')
    if s != orig:
        toggle_pages += 1
        write(path, s)
print('16 toggle pages:', toggle_pages, 'prashn:', toggle_q)

# ---------- 18) Subject consolidation ----------
# subject/index: ek lambi list ki jagah samooh (Computer ke 10 topic ek box me),
# maths alag entry hata — numeracy entry me kul ginati (40+1 test, 1450+7 prashn).
idx = open('subject/index.html', encoding='utf8').read()
items = dict()
for href, label, rest in re.findall(r'<li><a href="([^"]+)">([^<]+)</a> — ([^<]+)</li>', idx):
    items[href] = (label, rest)
if items and 'subject-group' not in idx:
    groups = [
        ('राजस्थान GK और GS', ['history.html','geography.html','culture.html','district.html',
                               'polity.html','economy.html','panchayat.html','revenue.html',
                               'law.html','rajasthan-gk.html','india-gk.html','current.html']),
        ('भाषा', ['hindi.html','english.html','sanskrit.html']),
        ('गणित, तर्क और विज्ञान', ['numeracy.html','reasoning.html','science.html','pedagogy.html']),
        ('Computer — सभी topic एक जगह', ['fundamentals.html','office.html','programming.html',
                                          'dsa.html','os.html','networks.html','security.html',
                                          'dbms.html','sad.html','web.html']),
    ]
    used = set()
    blocks = []
    for title, hrefs in groups:
        lis = []
        for h in hrefs:
            if h not in items:
                continue
            used.add(h)
            label, rest = items[h]
            if h == 'numeracy.html':
                rest = '41 topic test, bank में 1,457 प्रश्न'
            lis.append('<li><a href="%s">%s</a> — %s</li>' % (h, label, rest))
        blocks.append('<section class="panel subject-group"><h2 class="sec" style="margin-top:0">'
                      + title + '</h2><ul class="note-points">' + ''.join(lis) + '</ul></section>')
    leftover = [h for h in items if h not in used and h != 'maths.html']
    assert not leftover, 'group se chhoota subject: %s' % leftover
    new_body = '\n'.join(blocks)
    idx = re.sub(r'<section class="panel"><ul class="note-points">.*?</ul></section>',
                 lambda m: new_body, idx, count=1, flags=re.S)
    idx = idx.replace('30 विषयों के', '29 विषयों के')
    write('subject/index.html', idx)
    print('18 subject/index samooh:', len(groups), 'maths entry hati, numeracy kul 41/1457')

# numeracy page: maths wala 1 test + uska paper yahi jodo, ginati kul wali
num = open('subject/numeracy.html', encoding='utf8').read()
if 'topic-pyq-maths-1' not in num:
    num = num.replace('इस विषय के <b>40 topic test</b> हैं और प्रश्न bank में इस विषय के <b>1,450 प्रश्न</b>',
                      'इस विषय के <b>41 topic test</b> हैं और प्रश्न bank में इस विषय के <b>1,457 प्रश्न</b>')
    num = num.replace('<h2 class="sec">जिन paper में यह विषय आया</h2>',
                      '<li><a href="../test.html?id=topic-pyq-maths-1">गणित एवं DI — PYQ टेस्ट (School Lecturer)</a> (7 प्रश्न)</li>'
                      '</ul></section>\n<h2 class="sec">जिन paper में यह विषय आया</h2>', 1)
    # upar wale jod se pehle wala </ul></section> dohra na ho: pehla band hatao
    num = num.replace('</ul></section>\n<li><a href="../test.html?id=topic-pyq-maths-1">',
                      '<li><a href="../test.html?id=topic-pyq-maths-1">', 1)
    num = num.replace('<li><a href="maths.html">गणित (Maths)</a></li>', '')
    num = re.sub(r'<a class="chip"[^>]*href="maths\.html">[^<]*</a> ?', '', num)
    write('subject/numeracy.html', num)
    print('18 numeracy: maths test joda, ginati 41/1457')

# maths page: purana link toote nahi — saaf merge note + numeracy ka rasta,
# apna test/paper link bhi wahi rehta hai. Sitemap se bahar (neeche).
mat = open('subject/maths.html', encoding='utf8').read()
if 'numeracy.html' not in mat.split('<h2 class="sec">बाकी विषय</h2>')[0].split('</h1>')[-1]:
    mat = mat.replace('</h1>', '</h1>\n<p><b>गणित अब गणित एवं DI के साथ एक ही विषय है।</b> '
                      'सारे गणित topic test एक जगह मिलेंगे — <a href="numeracy.html">गणित एवं DI page खोलो</a>। '
                      'नीचे वाला test भी वहीं जुड़ गया है।</p>', 1)
    write('subject/maths.html', mat)
    print('18 maths page: merge note laga (purana link surakshit)')

# ---------- 17) Sitemap regenerate + robots ----------
# Kul HTML file data se gino; private/merged/404 sitemap me nahi.
PRIVATE = {'404.html', 'login.html', 'profile.html', 'progress.html', 'test.html',
           'diagnostic/index.html', 'subject/maths.html'}
all_html = sorted(glob.glob('*.html') + glob.glob('bharti/*.html') + glob.glob('paper/*.html')
                  + glob.glob('subject/*.html') + glob.glob('current-affairs/*.html')
                  + glob.glob('diagnostic/*.html'))
public = [f for f in all_html if f not in PRIVATE]
HOT = {'bharti/cetgrad.html','bharti/patwar.html','bharti/vdo.html','bharti/jracct.html','bharti/police.html'}
def sort_key(f):
    order = {'': 0}
    if f == 'index.html': return (0, '')
    top = f.split('/')[0] if '/' in f else ''
    rank = {'': 1, 'bharti': 2, 'subject': 3, 'paper': 4, 'current-affairs': 5}.get(top, 6)
    return (rank, f)
urls = []
for f in sorted(public, key=sort_key):
    loc = '' if f == 'index.html' else f
    # Asli content-taareekh: Phase-4 me badla page 2026-12-29 (IST),
    # baaki purane sitemap wali 2026-12-27. Staging copy ka mtime
    # sabka ek jaisa hai, use lastmod banana jhoothi taazgi hoti.
    body = open(f, encoding='utf8').read()
    mtime = '2026-12-29' if ('ans-reveal' in body or f in
             ('index.html', 'subject/index.html', 'subject/numeracy.html')) else '2026-12-27'
    pr = '1.0' if loc == '' else '0.9' if f in HOT else \
         '0.8' if '/' in f else '0.6'
    cf = 'daily' if loc == '' or f.startswith('current-affairs') else 'weekly'
    urls.append('  <url><loc>https://pyqghar.com/%s</loc><lastmod>%s</lastmod>'
                '<changefreq>%s</changefreq><priority>%s</priority></url>' % (loc, mtime, cf, pr))
xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
       '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
       + '\n'.join(urls) + '\n</urlset>\n')
write('sitemap.xml', xml)
print('17 sitemap URL:', len(urls), '| kul HTML:', len(all_html),
      '| bahar:', len(all_html) - len(public), sorted(PRIVATE))

robots = ('User-agent: *\n'
          'Allow: /\n'
          'Disallow: /login.html\n'
          'Disallow: /progress.html\n'
          'Disallow: /profile.html\n'
          'Disallow: /test.html\n'
          'Disallow: /diagnostic/\n'
          'Disallow: /tools/\n'
          '\nSitemap: https://pyqghar.com/sitemap.xml\n')
write('robots.txt', robots)
print('17 robots: login/progress/profile/test/diagnostic/tools disallow')
print('badli file kul:', len(changed))
