import { h } from './ui.js';

export const THEMES = [
  { id: 'classic', name: 'Classic' },
  { id: 'pink', name: 'Sticker Pink' },
    { id: 'leopard', name: 'Warm Leopard' },
  { id: 'money', name: 'Money' }
];
const KT = 'ml27-theme';
export const getTheme = () => localStorage.getItem(KT) || 'classic';

export function applyTheme() {
  const r = document.documentElement;
  const t = getTheme();
  r.setAttribute('data-theme', t);
  if (t === 'classic') r.removeAttribute('data-skin'); else r.setAttribute('data-skin', '1');
}

const FOLDER = { '🧼': 'care', '🥗': 'healthy', '🐷': 'money', '🍳': 'kitchen', '🌱': 'pgrowth' };

export function watchFolders() {
  const v = document.getElementById('view');
  if (!v) return;
  const tag = () => v.querySelectorAll('.pr-row:not([data-f])').forEach(r => {
    const i = r.querySelector('.pr-ico');
    const k = i && FOLDER[i.textContent.trim()];
    if (k) { r.classList.add('pr-' + k); r.setAttribute('data-f', k); }
  });
  new MutationObserver(tag).observe(v, { childList: true, subtree: true });
  tag();
}

export function themePicker() {
  const wrap = h('div', null);
  const draw = () => {
    const t = getTheme();
    wrap.replaceChildren(
      h('p', { class: 'hint' }, 'Choose your theme. It is saved on this phone.'),
      h('div', { class: 'chips' }, THEMES.map(x =>
        h('button', { type: 'button', class: 'chip' + (x.id === t ? ' on' : ''),
          onclick: () => { localStorage.setItem(KT, x.id); applyTheme(); draw(); } }, x.name))));
  };
  draw();
  return wrap;
}
