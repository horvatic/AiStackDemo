import { z } from 'zod';

export const todoId = z.int().positive().max(2147483647);

const fields = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .regex(/^[^\u0000]+$/),
  category: z.enum(['Work', 'Personal', 'Learning', 'Health']),
  priority: z.enum(['High', 'Medium', 'Low']),
});

// Only creation supplies defaults. A patch must leave omitted fields alone.
export const newTodo = fields.extend({
  category: fields.shape.category.default('Personal'),
  priority: fields.shape.priority.default('Medium'),
});

export const todoChanges = fields.extend({ completed: z.boolean() }).partial();
