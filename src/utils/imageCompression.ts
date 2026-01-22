import imageCompression from 'browser-image-compression';

export const compressImage = async (file: File): Promise<File> => {
    const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
    };

    try {
        const compressedFile = await imageCompression(file, options);
        return compressedFile;
    } catch (error) {
        console.error('Error compressing image:', error);
        throw new Error('Failed to compress image');
    }
};

export const uploadVoucher = async (file: File, userId: string): Promise<string> => {
    const { supabase } = await import('../config/supabaseClient');

    // Compress the image
    const compressedFile = await compressImage(file);

    // Generate unique filename
    const fileExt = compressedFile.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
        .from('vouchers')
        .upload(fileName, compressedFile);

    if (error) {
        throw new Error(`Upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
        .from('vouchers')
        .getPublicUrl(data.path);

    return publicUrl;
};
