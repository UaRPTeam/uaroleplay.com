CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY,
  slug text NOT NULL UNIQUE CHECK (length(slug) BETWEEN 1 AND 96 AND slug !~ '[/[:space:]]'),
  source_id text UNIQUE,
  draft jsonb,
  published jsonb,
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (draft IS NOT NULL OR published IS NOT NULL)
);
