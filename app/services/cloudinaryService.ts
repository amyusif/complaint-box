// Cloudinary Media Upload Service
import axios from 'axios';
import { CLOUDINARY_FOLDERS, CLOUDINARY_UPLOAD_URL, cloudinaryConfig } from '../config/cloudinary';
import { MediaFile } from '../types';

export interface UploadResult {
  url: string;
  cloudinaryId: string;
  thumbnailUrl?: string;
}

/**
 * Upload image or video to Cloudinary
 */
export const uploadMedia = async (
  fileUri: string,
  type: 'image' | 'video',
  folder: string = CLOUDINARY_FOLDERS.COMPLAINTS,
  onProgress?: (progress: number) => void
): Promise<UploadResult> => {
  try {
    const formData = new FormData();
    
    // Get file extension
    const fileExtension = fileUri.split('.').pop() || '';
    const fileName = `${Date.now()}.${fileExtension}`;

    // Append file
    formData.append('file', {
      uri: fileUri,
      type: type === 'image' ? `image/${fileExtension}` : `video/${fileExtension}`,
      name: fileName,
    } as any);

    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', folder);
    formData.append('resource_type', type);

    // Add transformation for images (auto optimize)
    if (type === 'image') {
      formData.append('transformation', 'q_auto,f_auto');
    }

    const response = await axios.post(CLOUDINARY_UPLOAD_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = (progressEvent.loaded / progressEvent.total) * 100;
          onProgress(Math.round(progress));
        }
      },
    });

    const result: UploadResult = {
      url: response.data.secure_url,
      cloudinaryId: response.data.public_id,
    };

    // Generate thumbnail URL for videos
    if (type === 'video') {
      result.thumbnailUrl = response.data.secure_url.replace(
        '/upload/',
        '/upload/so_0,w_400,h_300,c_fill/'
      ).replace(/\.[^.]+$/, '.jpg');
    }

    return result;
  } catch (error: any) {
    console.error('Cloudinary upload error:', error);
    throw new Error(error.response?.data?.error?.message || 'Failed to upload media');
  }
};

/**
 * Upload multiple media files
 */
export const uploadMultipleMedia = async (
  files: { uri: string; type: 'image' | 'video' }[],
  folder: string = CLOUDINARY_FOLDERS.COMPLAINTS,
  onProgress?: (progress: number) => void
): Promise<MediaFile[]> => {
  try {
    const totalFiles = files.length;
    let completedFiles = 0;

    const uploadPromises = files.map(async (file) => {
      const result = await uploadMedia(file.uri, file.type, folder, (fileProgress) => {
        const overallProgress = ((completedFiles + fileProgress / 100) / totalFiles) * 100;
        onProgress?.(Math.round(overallProgress));
      });

      completedFiles++;
      onProgress?.((completedFiles / totalFiles) * 100);

      const mediaFile: MediaFile = {
        id: result.cloudinaryId,
        url: result.url,
        cloudinaryId: result.cloudinaryId,
        type: file.type,
        thumbnailUrl: result.thumbnailUrl,
        uploadedAt: new Date(),
      };

      return mediaFile;
    });

    return await Promise.all(uploadPromises);
  } catch (error: any) {
    console.error('Multiple upload error:', error);
    throw new Error('Failed to upload media files');
  }
};

/**
 * Delete media from Cloudinary
 */
export const deleteMedia = async (cloudinaryId: string, resourceType: 'image' | 'video' = 'image'): Promise<void> => {
  try {
    // Note: Deletion requires server-side implementation for security
    console.warn('Media deletion should be handled server-side for security');
  } catch (error: any) {
    console.error('Delete media error:', error);
    throw new Error('Failed to delete media');
  }
};

/**
 * Generate optimized image URL with transformations
 */
export const getOptimizedImageUrl = (
  url: string,
  width?: number,
  height?: number,
  quality: 'auto' | number = 'auto'
): string => {
  if (!url.includes('cloudinary.com')) return url;

  const transformations: string[] = [];

  if (width) transformations.push(`w_${width}`);
  if (height) transformations.push(`h_${height}`);
  if (quality) transformations.push(`q_${quality}`);
  
  transformations.push('f_auto', 'c_fill');

  const transformation = transformations.join(',');
  return url.replace('/upload/', `/upload/${transformation}/`);
};

/**
 * Get video thumbnail URL
 */
export const getVideoThumbnail = (videoUrl: string, time: number = 0): string => {
  if (!videoUrl.includes('cloudinary.com')) return videoUrl;

  return videoUrl
    .replace('/upload/', `/upload/so_${time},w_400,h_300,c_fill/`)
    .replace(/\.[^.]+$/, '.jpg');
};
