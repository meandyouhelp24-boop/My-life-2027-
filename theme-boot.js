import { applyTheme, watchFolders, themePicker } from './theme.js';

applyTheme();
watchFolders();

const view = document.getElementById('view');

function addPicker() {
  if (!view || document.getElementById('ml-look')) return;
  const head = view.querySelector('.page-head');
  const h1 = head && head.querySelector('h1');
  if (!h1 || h1.textContent.trim() !== 'Settings') return;
  const card = document.createElement('div');
  card.className = 'card';
  card.id = 'ml-look';
  const title = document.createElement('h2');
  title.textContent = 'My look';
  card.append(title, themePicker());
  head.insertAdjacentElement('afterend', card);
}

if (view) new MutationObserver(addPicker).observe(view, { childList: true, subtree: true });
