CREATE TABLE todos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 180),
    category text NOT NULL CHECK (category IN ('Work', 'Personal', 'Learning', 'Health')),
    priority text NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
    completed boolean NOT NULL DEFAULT false
);
