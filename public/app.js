const $ = (selector) => document.querySelector(selector);
const filters = document.querySelectorAll('[data-filter]');
const menu = $('.menu');
const editor = $('#editor');
const form = $('#task-form');
const confirmDelete = $('#confirm');
let tasks = [];
let filter = 'all';
let selected;
let editing;
let dropdown;
let revision = 0;

function updateDate() {
  const now = new Date();
  $('#date').dateTime = now.toLocaleDateString('sv-SE');
  $('#date').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

const priorities = ['High', 'Medium', 'Low'];
function compare(a, b) {
  if (a.completed !== b.completed) return a.completed - b.completed;
  switch ($('#sort').value) {
    case 'priority':
      return priorities.indexOf(a.priority) - priorities.indexOf(b.priority);
    case 'category':
      return a.category.localeCompare(b.category);
    case 'title':
      return a.title.localeCompare(b.title);
    case 'oldest':
      return a.id - b.id;
    default:
      return b.id - a.id;
  }
}

function closeMenu() {
  dropdown?.setAttribute('aria-expanded', 'false');
  dropdown = null;
  menu.hidden = true;
}

function showMenu(button, task) {
  const wasOpen = button === dropdown;
  closeMenu();
  if (wasOpen) return;
  selected = task;
  dropdown = button;
  button.setAttribute('aria-expanded', 'true');
  menu.hidden = false;
  const box = button.getBoundingClientRect();
  menu.style.left = box.right - menu.offsetWidth + 'px';
  menu.style.top =
    window.scrollY +
    (box.bottom + menu.offsetHeight + 8 < innerHeight
      ? box.bottom + 4
      : box.top - menu.offsetHeight - 4) +
    'px';
  $('#edit').focus({ preventScroll: true });
}

function row(task) {
  const item = $('#row').content.firstElementChild.cloneNode(true);
  item.dataset.id = task.id;
  item.classList.toggle('done', task.completed);
  const toggle = item.querySelector('.toggle');
  toggle.ariaLabel = (task.completed ? 'Reopen ' : 'Complete ') + task.title;
  toggle.onclick = () => save('PATCH', task.id, { completed: !task.completed }, toggle);
  const title = item.querySelector('.title');
  title.textContent = task.title;
  title.onclick = () => openEditor(task);
  const category = item.querySelector('.category');
  category.textContent = task.category;
  category.classList.add(task.category);
  const flag = item.querySelector('.flag');
  flag.classList.add(task.priority);
  flag.querySelector('title').textContent = task.priority + ' priority';
  const more = item.querySelector('.more');
  more.ariaLabel = 'Options for ' + task.title;
  more.onclick = () => showMenu(more, task);
  return item;
}

function render() {
  closeMenu();
  const completed = tasks.filter((task) => task.completed);
  const groups = { all: tasks, active: tasks.filter((task) => !task.completed), completed };
  $('progress').max = tasks.length || 1;
  $('progress').value = completed.length;
  $('#summary').textContent = completed.length + ' of ' + tasks.length + ' completed';
  for (const button of filters) {
    const key = button.dataset.filter;
    button.setAttribute('aria-pressed', key === filter);
    button.querySelector('span').textContent = groups[key].length;
  }
  const visible = groups[filter].toSorted(compare);
  const focus = document.activeElement;
  const focusedId = focus.closest('li')?.dataset.id;
  $('#tasks').replaceChildren(...visible.map(row));
  if (focusedId) {
    const replacement = $('#tasks [data-id="' + focusedId + '"] .' + focus.classList[0]);
    (replacement || $('[aria-pressed="true"]')).focus({ preventScroll: true });
  }
  $('#empty').hidden = visible.length > 0;
  $('#empty p').textContent = {
    all: 'No tasks yet. Add your first task to get started.',
    active: 'You’re all caught up!',
    completed: 'No completed tasks yet.',
  }[filter];
}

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

function openEditor(task) {
  editing = task;
  form.reset();
  $('#editor-title').textContent = task ? 'Edit task' : 'New task';
  $('#save').textContent = task ? 'Save changes' : 'Create task';
  editor.querySelector('.error').textContent = '';
  if (task) {
    for (const key of ['title', 'category', 'priority']) form.elements[key].value = task[key];
  }
  editor.showModal();
}

form.onsubmit = (event) => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  if (editing) {
    for (const key of Object.keys(fields)) {
      if (fields[key] === editing[key]) delete fields[key];
    }
    if (!Object.keys(fields).length) return editor.close();
  }
  save(editing ? 'PATCH' : 'POST', editing?.id, fields, $('#save'));
};

$('#add').onclick = () => openEditor();
$('#edit').onclick = () => openEditor(selected);
$('#remove').onclick = () => {
  $('#victim').textContent = selected.title;
  confirmDelete.querySelector('.error').textContent = '';
  confirmDelete.showModal();
};
$('#delete').onclick = () => save('DELETE', selected.id, undefined, $('#delete'));
$('#agent').onclick = () => $('#setup').showModal();
for (const button of document.querySelectorAll('.copy')) {
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      $('#setup small').textContent = 'Copied to clipboard';
    } catch {
      $('#setup small').textContent = 'Select the text to copy it manually.';
    }
  };
}
for (const button of document.querySelectorAll('.close')) {
  button.onclick = () => button.closest('dialog').close();
}
for (const button of filters) {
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
document.addEventListener('click', (event) => {
  if (!event.target.closest('.more')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dropdown) {
    dropdown.focus();
    closeMenu();
  }
});
window.addEventListener('resize', closeMenu);

window.addEventListener('focus', () => refresh());
updateDate();
refresh(true);
setInterval(updateDate, 60000);
setInterval(() => {
  if (!document.hidden) refresh();
}, 3000);
