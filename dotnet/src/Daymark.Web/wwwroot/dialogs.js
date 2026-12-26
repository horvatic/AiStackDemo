const $ = (selector) => document.querySelector(selector);

export function openEditor(task, onSave) {
  const editor = $('#editor');
  const form = $('#task-form');
  form.reset();
  $('#editor-title').textContent = task ? 'Edit task' : 'New task';
  $('#save').textContent = task ? 'Save changes' : 'Create task';
  editor.querySelector('.error').textContent = '';
  if (task) {
    for (const key of ['title', 'category', 'priority']) form.elements[key].value = task[key];
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    // Send only edited fields so concurrent updates from MCP survive.
    if (task) {
      for (const key of Object.keys(fields)) {
        if (fields[key] === task[key]) delete fields[key];
      }
      if (!Object.keys(fields).length) return editor.close();
    }
    onSave(fields, $('#save'));
  };
  editor.showModal();
}

export function confirmRemoval(task, onDelete) {
  const dialog = $('#confirm');
  $('#victim').textContent = task.title;
  dialog.querySelector('.error').textContent = '';
  $('#delete').onclick = () => onDelete($('#delete'));
  dialog.showModal();
}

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
