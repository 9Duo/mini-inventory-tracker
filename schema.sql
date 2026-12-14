-- Run ONCE in a new, dedicated Supabase assessment project.
-- Public CRUD is intentional for disposable demonstration data only.
BEGIN;
CREATE TABLE public.inventory_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    category TEXT NOT NULL CHECK (length(trim(category)) > 0),
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    status TEXT NOT NULL CHECK (status IN ('In Stock', 'Low Stock', 'Out of Stock')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_items TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.inventory_items_id_seq TO anon;
CREATE POLICY "Allow inventory read" ON public.inventory_items FOR SELECT TO anon USING (true);
CREATE POLICY "Allow inventory create" ON public.inventory_items FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow inventory update" ON public.inventory_items FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow inventory delete" ON public.inventory_items FOR DELETE TO anon USING (true);
COMMIT;
