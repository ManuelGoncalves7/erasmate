/* Downloads and clipboard. */
import { toast } from '../components/toast.js';

export function downloadFile(name, content, type) {
  try {
    const blob = new Blob([content], { type }),
      a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
    return true;
  } catch {
    return false;
  }
}

export function copyText(t) {
  const done = () => toast('Copied to clipboard.');
  if (navigator.clipboard && window.isSecureContext)
    navigator.clipboard.writeText(t).then(done, () => fallbackCopy(t, done));
  else fallbackCopy(t, done);
}

export function fallbackCopy(t, cb) {
  const ta = document.createElement('textarea');
  ta.value = t;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    cb();
  } catch {
    toast('Copy not available — select the text manually.', 'warn');
  }
  ta.remove();
}
