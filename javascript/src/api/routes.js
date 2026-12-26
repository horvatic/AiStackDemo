import { Router } from 'express';
import { newTodo, todoChanges, todoId } from '../shared/todo-schema.js';
import { listTodos, createTodo, updateTodo, deleteTodo } from './postgres.js';

export const todos = Router();

todos.get('/', async (req, res) => {
  res.json(await listTodos());
});

todos.post('/', async (req, res) => {
  const task = newTodo.parse(req.body);
  res.status(201).json(await createTodo(task));
});

todos.patch('/:id', async (req, res) => {
  const id = todoId.parse(Number(req.params.id));
  const patch = todoChanges.parse(req.body);
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'Provide a field to change.' });
  sendTask(res, await updateTodo(id, patch));
});

todos.delete('/:id', async (req, res) => {
  const id = todoId.parse(Number(req.params.id));
  sendTask(res, await deleteTodo(id));
});

function sendTask(res, task) {
  if (!task) return res.status(404).json({ error: 'Task no longer exists.' });
  res.json(task);
}
