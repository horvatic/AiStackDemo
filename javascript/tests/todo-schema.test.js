import test from 'node:test';
import assert from 'node:assert/strict';
import { newTodo, todoChanges } from '../src/shared/todo-schema.js';

test('creating a task trims the title and fills in defaults', () => {
  assert.deepEqual(newTodo.parse({ title: '  Pack bags  ' }), {
    title: 'Pack bags',
    category: 'Personal',
    priority: 'Medium',
  });
});

test('a partial edit leaves all omitted fields untouched', () => {
  assert.deepEqual(todoChanges.parse({ completed: false }), { completed: false });
  assert.deepEqual(todoChanges.parse({ title: '  Pack bags  ' }), { title: 'Pack bags' });
});

test('the shared schema rejects invalid categories, priorities and fields', () => {
  for (const invalid of [{ category: 'Other' }, { priority: 'Urgent' }, { unknown: true }]) {
    assert.equal(newTodo.safeParse({ title: 'Pack bags', ...invalid }).success, false);
    assert.equal(todoChanges.safeParse(invalid).success, false);
  }
});
