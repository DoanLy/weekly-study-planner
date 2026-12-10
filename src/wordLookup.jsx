import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { TESTING_GLOSSARY } from './testing-glossary.js';
import { speakOnce } from './speech.jsx';

const translationCache = new Map();
let closeActivePopup = null;

const WORD_CHAR = /[\p{L}\p{M}'’-]/u;
const SKIP_TARGET = 'a,button,input,textarea,select,img,svg';

async function translateWord(word) {
  const canonical = Object.keys(TESTING_GLOSSARY).find(
    (k) => k.toLowerCase() === word.toLowerCase(),
  );
  if (canonical) return TESTING_GLOSSARY[canonical];
  const key = word.toLowerCase();
  if (translationCache.has(key)) return translationCache.get(key);
  try {
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(word)}`,
    );
    const data = await res.json();
    const translation = data?.[0]?.[0]?.[0];
    const result =
      translation && translation.toLowerCase() !== key ? translation : '(không tìm thấy)';
    translationCache.set(key, result);
    return result;
  } catch {
    return 'Lỗi kết nối';
  }
}

/* Tìm từ tiếng Anh ngay tại điểm bấm (dùng được cho cả HTML dựng bằng innerHTML). */
function wordAtPoint(x, y) {
  let node;
  let offset;
  if (document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(x, y);
    node = pos?.offsetNode;
    offset = pos?.offset;
  } else if (document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(x, y);
    node = range?.startContainer;
    offset = range?.startOffset;
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const text = node.textContent;
  let start = Math.min(offset, text.length);
  let end = start;
  while (start > 0 && WORD_CHAR.test(text[start - 1])) start--;
  while (end < text.length && WORD_CHAR.test(text[end])) end++;
  const word = text.slice(start, end).replace(/^['’-]+|['’-]+$/g, '');
  // Chỉ tra từ tiếng Anh: bỏ chữ có dấu tiếng Việt, số, từ quá ngắn.
  if (word.length < 2 || !/^[A-Za-z][A-Za-z'’-]*$/.test(word)) return null;
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  const rect = range.getBoundingClientRect();
  // Bấm ra ngoài chữ (khoảng trắng cuối dòng...) thì không tính.
  if (x < rect.left - 2 || x > rect.right + 2 || y < rect.top - 2 || y > rect.bottom + 2) {
    return null;
  }
  return { word, rect };
}

export function useWordLookup() {
  const [popup, setPopup] = useState(null);
  const token = useRef(0);

  const close = useCallback(() => setPopup(null), []);

  const open = useCallback((rawWord, rect) => {
    const word = rawWord.replace(/^['’-]+|['’-]+$/g, '');
    if (word.length < 2 || /^\d+$/.test(word)) return;
    closeActivePopup?.();
    closeActivePopup = close;
    const id = ++token.current;
    const x = Math.max(8, Math.min(rect.left, window.innerWidth - 300));
    const y = rect.bottom + 8;
    setPopup({
      word,
      translation: null,
      x,
      y,
      hl: { left: rect.left - 2, top: rect.top - 1, width: rect.width + 4, height: rect.height + 2 },
    });
    speakOnce(word);
    translateWord(word).then((translation) => {
      if (token.current === id) setPopup((prev) => (prev ? { ...prev, translation } : prev));
    });
  }, [close]);

  useEffect(() => {
    if (!popup) return undefined;
    const onDown = () => setPopup(null);
    const onKey = (e) => e.key === 'Escape' && setPopup(null);
    document.addEventListener('click', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onDown, true);
    return () => {
      document.removeEventListener('click', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onDown, true);
    };
  }, [popup]);

  useEffect(
    () => () => {
      if (closeActivePopup === close) closeActivePopup = null;
    },
    [close],
  );

  const handle = useCallback(
    (event) => {
      if (event.target.closest?.(SKIP_TARGET)) return;
      if (!window.getSelection()?.isCollapsed && event.type === 'click') return;
      const hit = wordAtPoint(event.clientX, event.clientY);
      if (!hit) return;
      event.stopPropagation();
      open(hit.word, hit.rect);
    },
    [open],
  );

  const node = popup && (
    <>
    <span
      aria-hidden="true"
      className="pointer-events-none fixed z-[69] rounded-md"
      style={{
        ...popup.hl,
        background: 'rgba(251, 217, 95, 0.7)',
        mixBlendMode: 'multiply',
      }}
    />
    <div
      className="fixed z-[70] max-w-[18rem] rounded-2xl border-[1.5px] border-ink-800 bg-paper p-3 shadow-pop"
      style={{ top: popup.y, left: popup.x }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-1 flex items-center gap-2">
        <p className="text-xs font-extrabold text-teal-600">{popup.word}</p>
        <button
          type="button"
          onClick={() => speakOnce(popup.word)}
          title="Nghe lại phát âm"
          aria-label="Nghe lại phát âm"
          className="icon-btn h-6 w-6"
        >
          <Volume2 size={13} />
        </button>
      </div>
      {popup.translation === null ? (
        <p className="text-xs font-semibold italic text-ink-400">Đang dịch...</p>
      ) : (
        <p className="text-xs font-semibold leading-relaxed text-ink-600">{popup.translation}</p>
      )}
    </div>
    </>
  );

  return {
    open,
    popup: node,
    // Vùng chỉ đọc: bấm 1 lần. Vùng đang soạn (contentEditable): bấm đúp để không vướng caret.
    clickProps: { onClick: handle },
    dblClickProps: { onDoubleClick: handle },
  };
}

/* Bọc nội dung chỉ đọc: bấm vào từ tiếng Anh bất kỳ để nghe phát âm + xem nghĩa. */
export function WordLookup({ as: Tag = 'div', children, ...rest }) {
  const lookup = useWordLookup();
  return (
    <>
      <Tag {...rest} {...lookup.clickProps}>
        {children}
      </Tag>
      {lookup.popup}
    </>
  );
}
