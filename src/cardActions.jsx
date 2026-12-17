import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Pin } from 'lucide-react';

/* Ghim lên đầu: mục có pinnedAt đứng trước, mục ghim sau cùng nằm trên cùng.
   Các mục còn lại giữ nguyên thứ tự cũ (sort của JS là ổn định). */
export function sortPinnedFirst(items, getPinnedAt = (item) => item.pinnedAt) {
  return [...items].sort((left, right) => {
    const a = getPinnedAt(left) || '';
    const b = getPinnedAt(right) || '';
    if (a && b) return b.localeCompare(a);
    if (a) return -1;
    if (b) return 1;
    return 0;
  });
}

export function htmlToCopyText(html) {
  const el = document.createElement('div');
  el.innerHTML = html || '';
  el.style.position = 'fixed';
  el.style.left = '-9999px';
  el.style.whiteSpace = 'pre-wrap';
  document.body.appendChild(el);
  // innerText khi phần tử đang nằm trong trang mới giữ đúng xuống dòng của <p>, <li>, <br>.
  const text = el.innerText || el.textContent || '';
  el.remove();
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

/* Copy cả bản có định dạng (dán vào Word/Docs giữ đậm, bảng...) lẫn bản chữ thường. */
export async function copyToClipboard(text, html) {
  try {
    if (html && window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new window.ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        }),
      ]);
      return true;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Trình duyệt chặn Clipboard API (http, quyền...) thì dùng cách cũ.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

export function CopyButton({ getText, getHtml, label, title = 'Copy nội dung', className = '' }) {
  const [state, setState] = useState('idle');
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleClick(event) {
    event.stopPropagation();
    const ok = await copyToClipboard(getText(), getHtml?.());
    setState(ok ? 'done' : 'fail');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 1600);
  }

  const Icon = state === 'done' ? Check : Copy;
  const text = state === 'done' ? 'Đã copy' : state === 'fail' ? 'Lỗi copy' : label;

  if (label) {
    return (
      <button type="button" onClick={handleClick} title={title} className={`btn btn-sm btn-outline ${className}`}>
        <Icon size={14} /> {text}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      title={state === 'done' ? 'Đã copy' : title}
      aria-label={title}
      className={`icon-btn h-8 w-8 ${state === 'done' ? 'bg-teal-100 text-teal-700' : ''} ${className}`}
    >
      <Icon size={14} />
    </button>
  );
}

export function PinButton({ pinned, onToggle, className = '' }) {
  const title = pinned ? 'Bỏ ghim' : 'Ghim lên đầu';
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      title={title}
      aria-label={title}
      aria-pressed={pinned}
      className={`icon-btn h-8 w-8 ${
        pinned ? 'bg-sun-300 text-ink-900 shadow-chip' : 'text-ink-400'
      } ${className}`}
    >
      <Pin size={14} className={pinned ? 'fill-current' : ''} />
    </button>
  );
}

export const PINNED_CARD_CLASS = 'ring-2 ring-sun-400 ring-offset-2 ring-offset-paper';
