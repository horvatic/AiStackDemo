import { z } from 'zod';

export const id = z.int().positive().max(2147483647);
export const task = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .regex(/^[^\u0000]+$/),
  category: z.enum(['Work', 'Personal', 'Learning', 'Health']).default('Personal'),
  priority: z.enum(['High', 'Medium', 'Low']).default('Medium'),
});
// Partial updates must never fill in omitted fields from creation defaults.
export const changes = task
  .extend({
    category: task.shape.category.removeDefault(),
    priority: task.shape.priority.removeDefault(),
    completed: z.boolean(),
  })
  .partial();
