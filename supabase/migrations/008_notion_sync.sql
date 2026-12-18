-- Configure document sources through the authenticated admin after setup.
create or replace function match_chunks(
  query_embedding vector(1536),
  match_portal_id uuid,
  match_count     int default 5,
  match_threshold float default 0.5
)
returns table (
  id       uuid,
  content  text,
  metadata jsonb,
  similarity float
)
language sql stable as $$
  select
    c.id,
    c.content,
    c.metadata,
    1 - (c.embedding <=> query_embedding) as similarity
  from portal_chunks c
  where c.portal_id = match_portal_id
    and 1 - (c.embedding <=> query_embedding) > match_threshold
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
