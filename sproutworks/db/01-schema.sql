-- A report contains aggregate Godot fixture results only. No player data.
CREATE TABLE IF NOT EXISTS check_runs (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    checked_at timestamptz NOT NULL DEFAULT now(),
    report jsonb NOT NULL CHECK (jsonb_typeof(report->'audit') = 'array')
);
