-- Create messages table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  read_by_student BOOLEAN NOT NULL DEFAULT false,
  read_by_security BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for messages
CREATE POLICY "Thread participants can view messages"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_threads
      WHERE id = thread_id AND (auth.uid() = student_id OR auth.uid() = security_id)
    )
  );

CREATE POLICY "Thread participants can insert messages"
  ON public.messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chat_threads
      WHERE id = thread_id AND (auth.uid() = student_id OR auth.uid() = security_id)
    )
  );

CREATE POLICY "Thread participants can update their read status"
  ON public.messages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_threads
      WHERE id = thread_id AND (auth.uid() = student_id OR auth.uid() = security_id)
    )
  );
