export interface Fingerprint {
  _id: string;
  filename: string;
  original_filename: string;
  perceptual_hash: string;
  average_hash: string;
  difference_hash: string;
  wavelet_hash: string;
  color_hash: string;
  upload_date: string;
  watermark_applied: boolean;
  platform_signature: boolean;
  app_image_id?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  image_id: string;
  filename: string;
  fingerprint: {
    perceptual_hash: string;
    average_hash: string;
    difference_hash: string;
    wavelet_hash: string;
    color_hash: string;
  };
  watermark_applied: boolean;
  platform_signature: boolean;
}

export interface VerifyResponse {
  match_found: boolean;
  match_percentage: number;
  fingerprint_id?: string;
  detected_modifications?: string[];
  platform_verified: boolean;
  original_app_image_id?: string;
  confidence: string;
}