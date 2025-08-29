-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) VALUES 
('profile-images', 'profile-images', true),
('claim-evidence', 'claim-evidence', false),
('policy-documents', 'policy-documents', false),
('farm-documents', 'farm-documents', false);

-- Storage policies for profile images (public)
CREATE POLICY "Public profile images are viewable" ON storage.objects
FOR SELECT USING (bucket_id = 'profile-images');

CREATE POLICY "Users can upload own profile images" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'profile-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own profile images" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'profile-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own profile images" ON storage.objects
FOR DELETE USING (
    bucket_id = 'profile-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for claim evidence (private)
CREATE POLICY "Users can view own claim evidence" ON storage.objects
FOR SELECT USING (
    bucket_id = 'claim-evidence' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload own claim evidence" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'claim-evidence' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own claim evidence" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'claim-evidence' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own claim evidence" ON storage.objects
FOR DELETE USING (
    bucket_id = 'claim-evidence' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Admins can access all claim evidence
CREATE POLICY "Admins can view all claim evidence" ON storage.objects
FOR SELECT USING (
    bucket_id = 'claim-evidence' 
    AND EXISTS (
        SELECT 1 FROM public.admin_users 
        WHERE user_id = auth.uid() 
        AND is_active = true
    )
);

-- Storage policies for policy documents (private)
CREATE POLICY "Users can view own policy documents" ON storage.objects
FOR SELECT USING (
    bucket_id = 'policy-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload own policy documents" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'policy-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for farm documents (private)
CREATE POLICY "Users can view own farm documents" ON storage.objects
FOR SELECT USING (
    bucket_id = 'farm-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload own farm documents" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'farm-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own farm documents" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'farm-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own farm documents" ON storage.objects
FOR DELETE USING (
    bucket_id = 'farm-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);
