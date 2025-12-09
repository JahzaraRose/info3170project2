-- Create lost_items table
CREATE TABLE IF NOT EXISTS public.lost_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  last_seen_location TEXT NOT NULL,
  last_seen_date DATE NOT NULL,
  contact_info TEXT NOT NULL,
  additional_details TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'found', 'claimed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lost_items
CREATE POLICY "Users can view their own lost items"
  ON public.lost_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lost items"
  ON public.lost_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lost items"
  ON public.lost_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Security and admin can view all lost items"
  ON public.lost_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('security', 'admin')
    )
  );
