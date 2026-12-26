CREATE TABLE todos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 180),
    category text NOT NULL CHECK (category IN ('Work', 'Personal', 'Learning', 'Health')),
    priority text NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
    completed boolean NOT NULL DEFAULT false
);

INSERT INTO todos (title, category, priority, completed) VALUES
    ('Water the plants', 'Personal', 'Low', true),
    ('Send meeting notes to the team', 'Work', 'Medium', true),
    ('Go for an evening walk', 'Health', 'Low', false),
    ('Plan the weekend trip', 'Personal', 'Low', false),
    ('Finish the PostgreSQL tutorial', 'Learning', 'Medium', false),
    ('Pick up groceries', 'Personal', 'Medium', false),
    ('Review the new landing page', 'Work', 'High', false);
