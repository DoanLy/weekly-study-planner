/* Dán HTML vào ô soạn tài liệu mà GIỮ NGUYÊN định dạng gốc.
   Ô soạn và khung xem dùng `white-space: pre-wrap`, nên các ký tự xuống dòng
   "ẩn" nằm giữa thẻ trong HTML copy từ web/ChatGPT/Google Docs/Word (vốn trình
   duyệt bỏ qua khi hiển thị bình thường) lại hiện thành dòng trống. Ở đây chỉ
   gỡ đúng phần khoảng trắng đó, không đụng tới thẻ, style hay đoạn trống thật. */

const BLOCK_TAGS = new Set([
  'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'BR', 'DD', 'DIV', 'DL', 'DT', 'FIGCAPTION',
  'FIGURE', 'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV',
  'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL',
]);
const UNSAFE_SELECTOR = 'script,style,link,meta,title,object,embed,iframe,xml';
// Nguồn tự khai báo giữ khoảng trắng (code, Google Docs...) thì để nguyên.
const PRESERVE_SELECTOR = 'pre,textarea,code,[style*="white-space: pre"],[style*="white-space:pre"]';

const isBlock = (node) => node?.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has(node.tagName);

/* Như trình duyệt làm với `white-space: normal`: chuỗi khoảng trắng/xuống dòng
   thành 1 dấu cách, và bỏ hẳn khoảng trắng sát ranh giới khối. */
function collapseSourceWhitespace(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!/[\n\r\t]/.test(node.data)) return;
    if (node.parentElement?.closest(PRESERVE_SELECTOR)) return;
    const parentIsBlock = node.parentNode === root || isBlock(node.parentNode);
    const startEdge = (!node.previousSibling && parentIsBlock) || isBlock(node.previousSibling);
    const endEdge = (!node.nextSibling && parentIsBlock) || isBlock(node.nextSibling);
    let data = node.data.replace(/[ \t\n\r]+/g, ' ');
    if (startEdge) data = data.replace(/^ /, '');
    if (endEdge) data = data.replace(/ $/, '');
    if (data) node.data = data;
    else node.remove();
  });
}

export function cleanPastedHtml(html) {
  const container = document.createElement('div');
  container.innerHTML = html;

  container.querySelectorAll(UNSAFE_SELECTOR).forEach((el) => el.remove());

  // Comment (<!--StartFragment-->, comment điều kiện của Word).
  const commentWalker = document.createTreeWalker(container, NodeFilter.SHOW_COMMENT);
  const comments = [];
  while (commentWalker.nextNode()) comments.push(commentWalker.currentNode);
  comments.forEach((comment) => comment.remove());

  // Chỉ gỡ phần có thể chạy script; mọi định dạng khác giữ nguyên.
  container.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const isJsUrl = (name === 'href' || name === 'src') && /^\s*javascript:/i.test(attr.value);
      if (name.startsWith('on') || isJsUrl) el.removeAttribute(attr.name);
    });
  });

  collapseSourceWhitespace(container);
  return container.innerHTML;
}
