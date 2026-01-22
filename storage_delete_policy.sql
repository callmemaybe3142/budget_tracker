-- Add DELETE policy for storage.objects
-- This allows users to delete their own voucher files

-- First, check if the policy already exists and drop it if needed
DROP POLICY IF EXISTS "Users can delete their own vouchers" ON storage.objects;

-- Create the DELETE policy
-- Users can only delete files in their own folder (userId/filename.ext)
CREATE POLICY "Users can delete their own vouchers" ON storage.objects
  FOR DELETE 
  USING (
    bucket_id = 'vouchers' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Optional: Also add UPDATE policy if you want to allow file updates
DROP POLICY IF EXISTS "Users can update their own vouchers" ON storage.objects;

CREATE POLICY "Users can update their own vouchers" ON storage.objects
  FOR UPDATE 
  USING (
    bucket_id = 'vouchers' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
