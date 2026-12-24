// Menu bài học bên trái + ô tìm chữ trong mọi bài. Dùng chung cho các trang bài học.
(() => {
    const lessons = window.AUTOMATION_LESSONS || [];
    const currentFile = location.pathname.split('/').pop();

    // ---- Ngôn ngữ: bản gốc tiếng Việt, bản tiếng Anh nằm trong thư mục en/ (sinh bằng scripts/i18n/build.py)
    const isEnglish = document.documentElement.lang === 'en';
    const t = (vi, en) => (isEnglish ? en : vi);
    const LANG_KEY = 'automation-lang';
    const PLACE_KEY = 'automation-place';
    const urlFor = (lang) => {
        const file = currentFile || 'java-string.html';
        const path = lang === 'en' ? (isEnglish ? file : 'en/' + file) : (isEnglish ? '../' + file : file);
        return path + location.search + location.hash;
    };
    // Đã chọn English thì trang mở mặc định (bản tiếng Việt) chuyển sang bản tiếng Anh
    try {
        if (!isEnglish && localStorage.getItem(LANG_KEY) === 'en') return location.replace(urlFor('en'));
    } catch (e) {}

    const titleOf = (lesson) => (isEnglish && lesson.titleEn) || lesson.title;

    // ---- Menu bên trái (desktop và ngăn kéo mobile)
    document.querySelectorAll('[data-lesson-menu]').forEach((nav) => {
        const inDrawer = nav.dataset.lessonMenu === 'drawer';
        const groups = new Map();
        lessons.forEach((lesson) => {
            if (!groups.has(lesson.group)) {
                const details = document.createElement('details');
                details.className = 'course-group';
                // Chỉ mở sẵn nhóm chứa bài đang xem, các nhóm khác thu gọn
                details.open = lessons.some((item) => item.group === lesson.group && item.file === currentFile);
                details.innerHTML = '<summary class="flex items-center justify-between gap-2 py-2 px-3 rounded-md font-semibold text-slate-200 hover:bg-[#1c2026] hover:text-white"><span></span><svg class="chevron w-4 h-4 shrink-0 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg></summary><div class="mt-1 space-y-0.5"></div>';
                details.querySelector('span').textContent = lesson.group;
                nav.appendChild(details);
                groups.set(lesson.group, details.lastElementChild);
            }
            if (!lesson.file) {
                const empty = document.createElement('span');
                empty.className = 'block py-1.5 pr-3 pl-6 text-slate-500 italic';
                empty.textContent = t('Chưa có bài', 'No lessons yet');
                groups.get(lesson.group).appendChild(empty);
                return;
            }
            const link = document.createElement('a');
            const active = lesson.file === currentFile;
            link.href = lesson.file;
            link.textContent = titleOf(lesson);
            link.className = 'sidebar-link' + (inDrawer ? ' drawer-link' : '') + (active ? ' active' : '') +
                ' block py-1.5 pr-3 pl-6 border-l-2 border-transparent rounded-r';
            if (active) link.setAttribute('aria-current', 'page');
            groups.get(lesson.group).appendChild(link);
        });
    });

    // ---- Tìm kiếm. Gõ không dấu vẫn ra chữ có dấu; gõ có dấu thì khớp đúng dấu.
    const PER_LESSON = 5; // số đoạn trích tối đa mỗi bài trong danh sách kết quả
    const article = document.querySelector('article');
    const bar = document.getElementById('searchBar');
    const input = document.getElementById('searchInput');
    const count = document.getElementById('searchCount');
    const panel = document.getElementById('searchResults');
    const prev = document.getElementById('searchPrev');
    const next = document.getElementById('searchNext');
    const canPaint = !!(window.CSS && CSS.highlights);
    let ranges = [];
    let current = -1;
    let latest = 0;
    const cache = new Map();

    const lower = (s) => Array.from({ length: s.length }, (_, i) => {
        const c = s[i].toLowerCase();
        return c.length === 1 ? c : s[i];
    }).join('');
    const strip = (s) => Array.from({ length: s.length }, (_, i) =>
        s[i] === 'đ' ? 'd' : s[i].normalize('NFD')[0]).join('');

    // Nối toàn bộ chữ của bài, để từ khóa nằm vắt qua nhiều thẻ (code tô màu) vẫn tìm được
    function collect(root) {
        const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const parts = [];
        let text = '';
        let lastBlock = null;
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.parentElement.closest('button')) continue;
            const block = node.parentElement.closest('p,li,dt,dd,td,th,h1,h2,h3,h4,pre,summary,div');
            if (block !== lastBlock) text += '\n';
            lastBlock = block;
            parts.push({ node, start: text.length });
            // Xuống dòng trong mã HTML chỉ là khoảng trắng, trừ trong <pre>
            text += node.parentElement.closest('pre') ? node.data : node.data.replace(/\s/g, ' ');
        }
        return { text, parts };
    }

    function positions(text, query) {
        let haystack = lower(text);
        if (strip(query) === query) haystack = strip(haystack);
        const found = [];
        for (let i = haystack.indexOf(query); i >= 0; i = haystack.indexOf(query, i + query.length)) found.push(i);
        return found;
    }

    function rangeAt(parts, from, to) {
        const find = (pos) => {
            let i = parts.length - 1;
            while (parts[i].start > pos) i--;
            return parts[i];
        };
        const a = find(from);
        const b = find(to - 1);
        const range = new Range();
        range.setStart(a.node, from - a.start);
        range.setEnd(b.node, to - b.start);
        return range;
    }

    function paint() {
        if (!canPaint) return;
        CSS.highlights.set('search', new Highlight(...ranges));
        const active = new Highlight(...(current < 0 ? [] : [ranges[current]]));
        active.priority = 1;
        CSS.highlights.set('search-current', active);
    }

    function show() {
        const query = input.value.trim();
        count.textContent = ranges.length ? (current + 1) + '/' + ranges.length : (query ? '0' : '');
        prev.disabled = next.disabled = !ranges.length;
        paint();
    }

    function go(index) {
        if (!ranges.length) return;
        current = (index + ranges.length) % ranges.length;
        const range = ranges[current];
        const el = range.startContainer.parentElement;
        // Kết quả nằm trong Gợi ý / Code mẫu đang đóng thì mở ra
        for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
        const rect = range.getBoundingClientRect();
        window.scrollBy({ top: rect.top - window.innerHeight / 2, behavior: 'instant' });
        const scroller = el.closest('pre, .overflow-x-auto');
        if (scroller) {
            const box = scroller.getBoundingClientRect();
            if (rect.left < box.left || rect.right > box.right) scroller.scrollLeft += rect.left - box.left - box.width / 2;
        }
        if (!canPaint) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range.cloneRange());
        }
        show();
    }

    // Chữ của một bài khác: tải file HTML một lần rồi giữ lại
    function textOf(lesson) {
        if (!cache.has(lesson.file)) {
            const request = fetch(lesson.file)
                .then((response) => {
                    if (!response.ok) throw new Error(response.status);
                    return response.text();
                })
                .then((html) => collect(new DOMParser().parseFromString(html, 'text/html').querySelector('article')).text);
            request.catch(() => cache.delete(lesson.file));
            cache.set(lesson.file, request);
        }
        return cache.get(lesson.file);
    }

    function make(tag, className, text) {
        const el = document.createElement(tag);
        el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    function snippet(text, at, length) {
        const flat = (s) => s.replace(/\s+/g, ' ');
        const line = make('span', 'block truncate');
        const before = flat(text.slice(Math.max(0, at - 24), at));
        line.append((at > 24 ? '…' : '') + before, make('mark', 'search-mark', text.slice(at, at + length)), flat(text.slice(at + length, at + length + 60)));
        return line;
    }

    async function list(query) {
        const ticket = ++latest;
        if (!query) { panel.hidden = true; return; }
        // Bài đang mở đứng đầu
        const ordered = lessons.filter((lesson) => lesson.file).sort((a, b) => (b.file === currentFile) - (a.file === currentFile));
        const results = await Promise.all(ordered.map(async (lesson) => {
            try {
                const text = lesson.file === currentFile ? collect(article).text : await textOf(lesson);
                return { lesson, text, hits: positions(text, query) };
            } catch (error) {
                return { lesson, failed: true, hits: [] };
            }
        }));
        if (ticket !== latest) return; // người dùng đã gõ tiếp

        panel.replaceChildren();
        results.forEach(({ lesson, text, hits, failed }) => {
            if (!hits.length && !failed) return;
            const heading = make('div', 'search-heading', lesson.group + ' › ' + titleOf(lesson));
            heading.append(make('span', 'ml-2 font-normal text-slate-500', failed ? t('không tải được', 'failed to load') : hits.length + t(' kết quả', ' results')));
            panel.append(heading);
            hits.slice(0, PER_LESSON).forEach((at, index) => {
                const row = make('button', 'search-row');
                row.type = 'button';
                row.append(snippet(text, at, query.length));
                row.addEventListener('click', () => {
                    panel.hidden = true;
                    if (lesson.file === currentFile) go(index);
                    else location.href = lesson.file + '?' + new URLSearchParams({ q: input.value.trim(), hit: index });
                });
                panel.append(row);
            });
            if (hits.length > PER_LESSON) {
                const more = make('button', 'search-row text-slate-400', t('Còn ', '') + (hits.length - PER_LESSON) + t(' kết quả nữa, bấm để xem tiếp', ' more results, click to continue'));
                more.type = 'button';
                more.addEventListener('click', () => {
                    panel.hidden = true;
                    if (lesson.file === currentFile) go(PER_LESSON);
                    else location.href = lesson.file + '?' + new URLSearchParams({ q: input.value.trim(), hit: PER_LESSON });
                });
                panel.append(more);
            }
        });
        if (!panel.childElementCount) panel.append(make('div', 'px-3 py-2 text-slate-400', t('Không thấy trong bài nào', 'Nothing found in any lesson')));
        panel.hidden = false;
    }

    const normalized = () => lower(input.value.trim().normalize('NFC'));

    function search(index, withList) {
        const query = normalized();
        ranges = [];
        current = -1;
        if (query) {
            const { text, parts } = collect(article);
            ranges = positions(text, query).map((i) => rangeAt(parts, i, i + query.length));
        }
        if (ranges.length) go(index); else show();
        if (withList) list(query);
    }

    function clear() {
        input.value = '';
        search(0, true);
        input.focus();
    }

    input.addEventListener('input', () => search(0, true));
    input.addEventListener('focus', () => list(normalized()));
    input.addEventListener('keydown', (event) => {
        if (event.isComposing) return;
        if (event.key === 'Enter') {
            event.preventDefault();
            latest++;
            panel.hidden = true;
            go(current + (event.shiftKey ? -1 : 1));
        }
        if (event.key === 'Escape') {
            // Esc lần đầu đóng danh sách, lần sau xóa từ khóa
            if (!panel.hidden) { latest++; panel.hidden = true; } else clear();
        }
    });
    const step = (by) => { latest++; panel.hidden = true; go(current + by); };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    document.getElementById('searchClear').addEventListener('click', clear);
    document.addEventListener('pointerdown', (event) => {
        if (!bar.contains(event.target)) { latest++; panel.hidden = true; }
    });

    // ---- Nút đổi ngôn ngữ, góc trên bên phải cạnh ô tìm kiếm
    const style = document.createElement('style');
    style.textContent = `
        #searchBar { gap: 0.75rem; }
        #searchBox { min-width: 0; }
        #langSwitch { display: flex; flex-shrink: 0; align-items: center; gap: 0.125rem; padding: 0.1875rem; border: 1px solid #2b313a; border-radius: 8px; background: #16191d; font-size: 0.8125rem; }
        #langSwitch svg { width: 1rem; height: 1rem; margin: 0 0.25rem 0 0.375rem; color: #8b949e; }
        #langSwitch button { padding: 0.3125rem 0.625rem; border-radius: 6px; color: #94a3b8; white-space: nowrap; }
        #langSwitch button:hover { color: #fff; }
        #langSwitch button[aria-pressed="true"] { background: #2b313a; color: #fff; font-weight: 600; }
        #langSwitch button:focus-visible { outline: 2px solid #61afef; outline-offset: 1px; }
        #langSwitch .short { display: none; }
        @media (max-width: 639px) {
            #searchBar { gap: 0.5rem; }
            #langSwitch svg, #langSwitch .full { display: none; }
            #langSwitch .short { display: inline; }
            #langSwitch button { padding: 0.3125rem 0.5rem; }
        }`;
    document.head.appendChild(style);
    const switcher = document.createElement('div');
    switcher.id = 'langSwitch';
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Ngôn ngữ / Language');
    switcher.innerHTML = '<svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
    [['vi', 'Tiếng Việt', 'VI'], ['en', 'English', 'EN']].forEach(([lang, name, short]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.lang = lang;
        button.setAttribute('aria-label', name);
        button.setAttribute('aria-pressed', String((lang === 'en') === isEnglish));
        button.innerHTML = '<span class="full">' + name + '</span><span class="short">' + short + '</span>';
        button.addEventListener('click', () => {
            if ((lang === 'en') === isEnglish) return;
            try {
                localStorage.setItem(LANG_KEY, lang);
                // Nhớ mục đang đọc (id giống nhau ở hai bản) để mở bản kia đúng chỗ
                const above = [...article.querySelectorAll('[id]')].filter((el) => el.getBoundingClientRect().top <= 80).pop();
                if (above && window.scrollY > 0) {
                    sessionStorage.setItem(PLACE_KEY, JSON.stringify({ file: currentFile, id: above.id, top: above.getBoundingClientRect().top }));
                }
            } catch (e) {}
            location.href = urlFor(lang);
        });
        switcher.appendChild(button);
    });
    bar.append(switcher); // ngoài cùng bên phải, đúng chỗ người dùng quen tìm

    window.addEventListener('load', () => {
        try {
            const place = JSON.parse(sessionStorage.getItem(PLACE_KEY));
            sessionStorage.removeItem(PLACE_KEY);
            const el = place && place.file === currentFile && document.getElementById(place.id);
            if (el) window.scrollBy({ top: el.getBoundingClientRect().top - place.top, behavior: 'instant' });
        } catch (e) {}
    });

    // Mở từ kết quả tìm kiếm của bài khác: ?q=từ khóa&hit=số thứ tự
    const params = new URLSearchParams(location.search);
    if (params.get('q')) {
        input.value = params.get('q');
        search(Number(params.get('hit')) || 0, false);
        history.replaceState(null, '', location.pathname);
    }
})();
