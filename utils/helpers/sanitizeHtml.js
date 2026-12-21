const DANGEROUS_TAGS = [
  'script',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'link',
  'meta',
  'base',
  'style',
  'svg',
  'math',
];

const URL_ATTRS = ['href', 'src', 'xlink:href', 'formaction', 'action'];

/**
 * Làm sạch HTML trước khi đưa vào dangerouslySetInnerHTML để giảm rủi ro XSS.
 * (Khuyến nghị thay bằng DOMPurify nếu dự án cài thêm dependency.)
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== 'string') return '';

  // Chạy phía trình duyệt: parse bằng DOMParser và lọc node/attr nguy hiểm
  if (typeof window !== 'undefined' && typeof window.DOMParser === 'function') {
    const parser = new window.DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    DANGEROUS_TAGS.forEach(tag => {
      doc.querySelectorAll(tag).forEach(el => el.remove());
    });

    doc.querySelectorAll('*').forEach(el => {
      Array.from(el.attributes).forEach(attr => {
        const name = attr.name.toLowerCase();
        const value = (attr.value || '').trim().toLowerCase();

        // Xóa mọi event handler inline (onclick, onerror, onload, ...)
        if (name.startsWith('on')) {
          el.removeAttribute(attr.name);
          return;
        }

        // Chặn URL dạng javascript: hoặc vbscript: hoặc data:text/html
        if (URL_ATTRS.includes(name)) {
          const normalized = value.replace(/\s+/g, '');
          if (
            normalized.startsWith('javascript:') ||
            normalized.startsWith('vbscript:') ||
            normalized.startsWith('data:text/html')
          ) {
            el.removeAttribute(attr.name);
          }
        }
      });
    });

    return doc.body.innerHTML;
  }

  // Fallback phía SSR
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<(object|embed|style|link|meta|base|svg|math)[\s\S]*?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(href|src)\s*=\s*["']?\s*(javascript|vbscript):[^"'\s>]*/gi, '');
}

