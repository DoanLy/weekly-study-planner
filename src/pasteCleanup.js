/* Làm sạch HTML dán vào ô soạn tài liệu.
   Ô soạn và khung xem dùng `white-space: pre-wrap`, nên các ký tự xuống dòng
   "ẩn" nằm giữa thẻ trong HTML copy từ web/ChatGPT/Google Docs/Word bị hiện
   thành dòng trống. Thêm vào đó là <p> rỗng, <br> thừa và margin inline. */

const BLOCK_TAGS = new Set([
  'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DIV', 'DL', 'DT', 'FIGURE',
  'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV',
  'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL',
]);
// Khối có thể "rỗng" (chỉ chứa khoảng trắng / <br>) và đáng bỏ đi.
const EMPTYABLE_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'SECTION', 'ARTICLE']);
const UNSAFE_SELECTOR = 'script,style,link,meta,title,object,embed,iframe,xml';
const KEEP_STYLES = [
  'font-weight',
  'font-style',
  'text-decoration',
  'text-decoration-line',
  'color',
  'background-color',
  'text-align',
];
const KEEP_ATTRS = new Set(['href', 'colspan', 'rowspan', 'style', 'src', 'alt']);
const BLANK = /^[\s ​﻿]*$/;

const isBlock = (node) => node?.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has(node.tagName);
const isBr = (node) => node?.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR';
const isInPre = (node) => Boolean(node.parentElement?.closest('pre,code'));

function unwrap(el) {
  el.replaceWith(...el.childNodes);
}

function hasMedia(el) {
  return Boolean(el.querySelector('img,table,hr,video,audio,input'));
}

function isEmptyBlock(el) {
  return EMPTYABLE_TAGS.has(el.tagName) && BLANK.test(el.textContent) && !hasMedia(el);
}

/* Bỏ text node chỉ toàn khoảng trắng có xuống dòng (nằm sát thẻ khối),
   và gọt xuống dòng ở 2 đầu đoạn chữ khi nó chạm ranh giới khối. */
function tidyWhitespaceNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!node.data.includes('\n') || isInPre(node)) return;
    const prev = node.previousSibling;
    const next = node.nextSibling;
    const parentIsBlock = node.parentNode === root || isBlock(node.parentNode);
    const atStart = !prev && parentIsBlock;
    const atEnd = !next && parentIsBlock;
    const startEdge = atStart || isBlock(prev) || isBr(prev);
    const endEdge = atEnd || isBlock(next) || isBr(next);
    if (BLANK.test(node.data) && (startEdge || endEdge)) {
      node.remove();
      return;
    }
    let data = node.data;
    if (startEdge) data = data.replace(/^[\s ]*\n[\s ]*/, '');
    if (endEdge) data = data.replace(/[\s ]*\n[\s ]*$/, '');
    node.data = data;
  });
}

/* Gộp dòng trống: bỏ <br> thừa ở đầu/cuối khối và giữa 2 khối,
   gộp nhiều khối rỗng liền nhau thành 1, bỏ khối rỗng ở đầu/cuối. */
export function removeBlankLines(root) {
  tidyWhitespaceNodes(root);

  // <br> nằm ngay đầu/cuối một khối có chữ, hoặc kẹp giữa 2 khối → thừa.
  Array.from(root.querySelectorAll('br')).forEach((br) => {
    const parent = br.parentElement;
    if (!parent) return;
    const prev = br.previousSibling;
    const next = br.nextSibling;
    const parentBlock = parent === root || BLOCK_TAGS.has(parent.tagName);
    const parentHasText = !BLANK.test(parent.textContent);
    if (isBlock(prev) || isBlock(next)) {
      br.remove();
    } else if (parentBlock && parentHasText && (!prev || !next)) {
      br.remove();
    }
  });

  // Nhiều <br> liền nhau (từ 3 trở lên) → còn 2 (tức tối đa 1 dòng trống).
  Array.from(root.querySelectorAll('br')).forEach((br) => {
    let count = 1;
    let cursor = br.nextSibling;
    while (cursor && (isBr(cursor) || (cursor.nodeType === Node.TEXT_NODE && BLANK.test(cursor.data)))) {
      const following = cursor.nextSibling;
      if (isBr(cursor)) {
        count += 1;
        if (count > 2) cursor.remove();
      }
      cursor = following;
    }
  });

  // Khối rỗng: bỏ nếu nằm đầu/cuối hoặc ngay sau một khối rỗng khác.
  let changed = true;
  while (changed) {
    changed = false;
    Array.from(root.querySelectorAll('*')).forEach((el) => {
      // root có thể là div tạm chưa gắn vào trang (isConnected luôn false), nên dùng contains.
      if (!root.contains(el) || !isEmptyBlock(el)) return;
      const parent = el.parentElement;
      const prevEl = el.previousElementSibling;
      const nextEl = el.nextElementSibling;
      const atEdge = !prevEl || !nextEl;
      const afterEmpty = prevEl && isEmptyBlock(prevEl);
      // Ô trống trong bảng/danh sách thì không đụng tới.
      const insideCell = parent && parent !== root && /^(TD|TH|LI)$/.test(parent.tagName) && !prevEl && !nextEl;
      if (insideCell) return;
      if (atEdge || afterEmpty) {
        el.remove();
        changed = true;
      }
    });
  }
  // Ngoài cùng: bỏ <br> rơi rớt ở đầu/cuối cả tài liệu.
  while (isBr(root.firstChild) || (root.firstChild?.nodeType === Node.TEXT_NODE && BLANK.test(root.firstChild.data))) {
    root.firstChild.remove();
  }
  while (isBr(root.lastChild) || (root.lastChild?.nodeType === Node.TEXT_NODE && BLANK.test(root.lastChild.data))) {
    root.lastChild.remove();
  }
}

function cleanStyle(el) {
  const kept = KEEP_STYLES.map((prop) => {
    const value = el.style.getPropertyValue(prop);
    if (!value) return '';
    // Chữ đen / nền trắng / trong suốt là mặc định của nguồn, giữ lại chỉ làm bẩn.
    if (prop === 'color' && /^(rgb\(0, 0, 0\)|#000000|black|windowtext)$/i.test(value)) return '';
    if (prop === 'background-color' && /^(transparent|rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)|#ffffff|white)$/i.test(value)) return '';
    if (prop.startsWith('text-decoration') && /none/.test(value)) return '';
    if (prop === 'font-weight' && /^(normal|400)$/.test(value)) return '';
    if (prop === 'font-style' && value === 'normal') return '';
    return `${prop}: ${value}`;
  }).filter(Boolean);
  if (kept.length) el.setAttribute('style', kept.join('; '));
  else el.removeAttribute('style');
}

/* Dùng khi dán HTML từ nguồn ngoài vào ô soạn tài liệu. */
export function cleanPastedHtml(html) {
  const container = document.createElement('div');
  container.innerHTML = html;

  container.querySelectorAll(UNSAFE_SELECTOR).forEach((el) => el.remove());

  // Comment (<!--StartFragment-->, comment điều kiện của Word).
  const commentWalker = document.createTreeWalker(container, NodeFilter.SHOW_COMMENT);
  const comments = [];
  while (commentWalker.nextNode()) comments.push(commentWalker.currentNode);
  comments.forEach((c) => c.remove());

  Array.from(container.querySelectorAll('*')).forEach((el) => {
    // Thẻ của Word (<o:p>...) và wrapper <b style="font-weight:normal"> của Google Docs.
    if (el.tagName.includes(':')) {
      unwrap(el);
      return;
    }
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const isJsUrl = (name === 'href' || name === 'src') && /^\s*javascript:/i.test(attr.value);
      if (!KEEP_ATTRS.has(name) || isJsUrl) el.removeAttribute(attr.name);
    });
    if (el.hasAttribute('style')) {
      const normalWeight = /^(B|STRONG)$/.test(el.tagName) && /^(normal|400)$/.test(el.style.fontWeight);
      cleanStyle(el);
      if (normalWeight) {
        unwrap(el);
        return;
      }
    }
    if (el.tagName === 'SPAN' && !el.attributes.length) unwrap(el);
  });

  removeBlankLines(container);
  return container.innerHTML;
}

/* Dán chữ thường: tối đa 1 dòng trống giữa các đoạn. */
export function cleanPastedText(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
