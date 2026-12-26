const $ = (selector) => document.querySelector(selector);
const filters = document.querySelectorAll('[data-filter]');
const menu = $('.menu');
let dropdown;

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

function showMenu(button, task, actions) {
  const wasOpen = button === dropdown;
  closeMenu();
  if (wasOpen) return;
  $('#edit').onclick = () => actions.edit(task);
  $('#remove').onclick = () => actions.remove(task);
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

function row(task, actions) {
  const item = $('#row').content.firstElementChild.cloneNode(true);
  item.dataset.id = task.id;
  item.classList.toggle('done', task.completed);
  const toggle = item.querySelector('.toggle');
  toggle.ariaLabel = (task.completed ? 'Reopen ' : 'Complete ') + task.title;
  toggle.onclick = () => actions.toggle(task, toggle);
  const title = item.querySelector('.title');
  title.textContent = task.title;
  title.onclick = () => actions.edit(task);
  const category = item.querySelector('.category');
  category.textContent = task.category;
  category.classList.add(task.category);
  const flag = item.querySelector('.flag');
  flag.classList.add(task.priority);
  flag.querySelector('title').textContent = task.priority + ' priority';
  const more = item.querySelector('.more');
  more.ariaLabel = 'Options for ' + task.title;
  more.onclick = () => showMenu(more, task, actions);
  return item;
}

export function renderTaskList(tasks, filter, actions) {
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
  $('#tasks').replaceChildren(...visible.map((task) => row(task, actions)));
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
