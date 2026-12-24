"""Bản tiếng Anh của các bài Automation.

Trang tiếng Việt (public/automation/*.html) là bản gốc. Bản dịch nằm trong scripts/i18n/en/*.json
dạng { "đoạn tiếng Việt": "English" }. Sau khi sửa bài, chạy:

    python scripts/i18n/build.py            # sinh lại public/automation/en/
    python scripts/i18n/build.py --missing DIR   # ghi các đoạn chưa dịch ra DIR/<bài>.json
"""
import glob, io, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'public', 'automation')
TR = os.path.join(ROOT, 'scripts', 'i18n', 'en')

VI = re.compile('[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]', re.I)
TOKEN = re.compile(r'<!--.*?-->|<(script|style)\b([^>]*)>(.*?)</\1>|</?([a-zA-Z][\w-]*)(?:"[^"]*"|\'[^\']*\'|[^\'">])*>', re.S)
INLINE = {'a', 'b', 'br', 'code', 'em', 'i', 'kbd', 'mark', 'small', 'span', 'strong', 'sub', 'sup', 'u', 'wbr'}
ATTR = re.compile(r'\s(aria-label|title|placeholder|alt|content|data-[\w-]+)="([^"]*)"')
JSSTR = re.compile(r'//[^\n]*|/\*.*?\*/|/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n*\[])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n\[])*/(?=[.,;)\s])'
                   r'|`((?:\\.|[^`\\])*)`|\'((?:\\.|[^\'\\\n])*)\'|"((?:\\.|[^"\\\n])*)"', re.S)
# Đoạn tiếng Việt không dấu (không nhận ra được bằng ký tự)
PLAIN = {'Sai', 'Xem', 'Cho', 'Trung bình', 'Dùng', 'Khi', 'Hàm', 'Xong'}
PLAIN_WORD = re.compile(r'(?<![\w-])(Sau|sau|Cho|cho|Trong|trong|Sang|sang|Theo|theo|khi|hay|thay|hai|con|anh em|Anh em|xem|gom|khung|Mua)(?![\w-])')


def segments(s):
    """Trả về [(start, end)] của mọi đoạn cần dịch trong một trang HTML."""
    out = []

    def add(a, b):
        chunk = s[a:b]
        a += len(chunk) - len(chunk.lstrip())
        b -= len(chunk) - len(chunk.rstrip())
        text = s[a:b]
        bare = re.sub('<[^>]+>', '', re.sub(r'<code\b.*?</code>', '', text, flags=re.S)).strip()
        if text and (VI.search(text) or bare in PLAIN or re.search(r'\bMua\b', text) or (pre_start is None and PLAIN_WORD.search(bare))):
            out.append((a, b))

    def lines(a, b):
        for m in re.finditer(r'[^\n]+', s[a:b]):
            add(a + m.start(), a + m.end())

    run, pre_start, pos = None, None, 0
    for m in TOKEN.finditer(s):
        if pre_start is None and m.start() > pos and s[pos:m.start()].strip() and run is None:
            run = pos
        pos = m.end()
        block_tag, attrs, body, tag = m.group(1), m.group(2), m.group(3), (m.group(4) or '').lower()
        if tag == 'pre':
            if m.group(0).startswith('</'):
                lines(pre_start, m.start())
                pre_start = None
            else:
                if run is not None:
                    add(run, m.start())
                    run = None
                pre_start = m.end()
            continue
        if pre_start is not None:
            continue
        if tag:
            for a in ATTR.finditer(m.group(0)):
                add(m.start() + a.start(2), m.start() + a.end(2))
        if tag in INLINE:
            if run is None:
                run = m.start()
            continue
        if run is not None:
            add(run, m.start())
            run = None
        if block_tag == 'script':
            base = m.start(3)
            if 'text/plain' in attrs:
                lines(base, m.end(3))
            else:
                for j in JSSTR.finditer(body):
                    g = j.lastindex
                    if g:
                        add(base + j.start(g), base + j.end(g))
    return sorted(out)


def load():
    memory = {}
    for f in sorted(glob.glob(os.path.join(TR, '*.json'))):
        memory.update(json.load(io.open(f, encoding='utf-8')))
    return memory


def main():
    memory = load()
    missing_dir = sys.argv[2] if '--missing' in sys.argv else None
    os.makedirs(os.path.join(SRC, 'en'), exist_ok=True)
    seen, total = set(), 0
    for f in sorted(glob.glob(os.path.join(SRC, '*.html'))):
        name = os.path.basename(f)
        s = io.open(f, encoding='utf-8', newline='').read()
        nl = '\r\n' if '\r\n' in s else '\n'
        s = s.replace('\r\n', '\n')
        segs = segments(s)
        missing = list(dict.fromkeys(s[a:b] for a, b in segs if s[a:b] not in memory and s[a:b] not in seen))
        total += len(missing)
        if missing_dir:
            seen.update(missing)
            json.dump(missing, io.open(os.path.join(missing_dir, name[:-5] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
            print(name, len(missing), sum(map(len, missing)))
            continue
        for a, b in reversed(segs):
            s = s[:a] + memory.get(s[a:b], s[a:b]) + s[b:]
        s = s.replace('<html lang="vi"', '<html lang="en"', 1)
        s = re.sub(r'(src|href)="(lessons\.js|lesson-nav\.js|lesson-titles\.css)"', r'\1="../\2"', s)
        io.open(os.path.join(SRC, 'en', name), 'w', encoding='utf-8', newline='').write(s.replace('\n', nl))
    print('chưa dịch:', total)


main()
