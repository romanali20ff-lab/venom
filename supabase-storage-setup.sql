-- ============================================================
-- Venom — Supabase Storage Setup
-- Run this once in your Supabase SQL Editor to enable
-- background image & video uploads from the dashboard.
-- ============================================================

-- 1. Create the public "backgrounds" bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'backgrounds',
  'backgrounds',
  true,
  52428800,  -- 50 MB per file
  ARRAY['image/jpeg','image/png','image/gif','image/webp','image/svg+xml','video/mp4','video/webm','video/ogg']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800;

-- 2. Allow authenticated users to upload their own files
CREATE POLICY "Authenticated users can upload backgrounds"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 3. Allow users to update/overwrite their own files
CREATE POLICY "Users can update their own backgrounds"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 4. Allow users to delete their own files
CREATE POLICY "Users can delete their own backgrounds"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 5. Allow anyone to read/view uploaded backgrounds (public bucket)
CREATE POLICY "Public read access for backgrounds"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'backgrounds');
