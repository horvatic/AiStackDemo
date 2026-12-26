import { renderTaskList } from './task-list.js';
import { openEditor, confirmRemoval } from './dialogs.js';

const $ = (selector) => document.querySelector(selector);
let tasks = [];
let filter = 'all';
let revision = 0;

const actions = {
  edit: (task) => openEditor(task, (changes, button) => save('PATCH', task.id, changes, button)),
  remove: (task) => confirmRemoval(task, (button) => save('DELETE', task.id, undefined, button)),
  toggle: (task, button) => save('PATCH', task.id, { completed: !task.completed }, button),
};

function render() {
  renderTaskList(tasks, filter, actions);
}

function updateDate() {
  const now = new Date();
  $('#date').dateTime = now.toLocaleDateString('sv-SE');
  $('#date').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

// Ignore slow responses when a newer poll or a user action has already refreshed the list.
async function refresh(force = false) {
  const current = ++revision;
  try {
    const response = await fetch('/api/todos', { signal: AbortSignal.timeout(2500) });
    if (!response.ok) throw new Error();
    const rows = await response.json();
    if (current !== revision) return;
    $('#sync').textContent = 'Synced';
    $('#sync').className = 'online';
    if (force || JSON.stringify(rows) !== JSON.stringify(tasks) || !$('#summary').textContent) {
      tasks = rows;
      render();
    }
  } catch {
    if (current !== revision) return;
    $('#sync').textContent = 'Reconnecting';
    $('#sync').className = '';
  }
}

async function save(method, id, data, button) {
  const dialog = button.closest('dialog');
  const error = dialog?.querySelector('.error') || $('#alert');
  error.textContent = '';
  button.disabled = true;
  try {
    const path = '/api/todos' + (id ? '/' + id : '');
    const response = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) {
      error.textContent = (await response.json()).error;
      return;
    }
    dialog?.close();
    if (method === 'POST') filter = 'all';
    await refresh(true);
  } catch {
    error.textContent = 'Could not confirm changes. Check the list before retrying.';
  } finally {
    button.disabled = false;
    error.hidden = !error.textContent;
  }
}

$('#add').onclick = () => openEditor(null, (fields, button) => save('POST', null, fields, button));
for (const button of document.querySelectorAll('[data-filter]')) {
  button.onclick = () => {
    filter = button.dataset.filter;
    render();
  };
}
$('#sort').onchange = () => {
  $('.sort span').textContent =
    $('#sort').value === 'default' ? 'Sort' : $('#sort').selectedOptions[0].text;
  render();
};

window.addEventListener('focus', () => refresh());
updateDate();
refresh(true);
setInterval(updateDate, 60000);
setInterval(() => {
  if (!document.hidden) refresh();
}, 3000);
