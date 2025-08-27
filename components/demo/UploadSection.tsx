'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadImage } from '@/lib/api';
import { FiUploadCloud, FiImage, FiCheck, FiDownload } from 'react-icons/fi';
import { toast } from '@/components/Toast';

interface UploadSectionProps {
  onSuccess: () => void;
}

export default function UploadSection({ onSuccess }: UploadSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [applyWatermark, setApplyWatermark] = useState(false);
  const [watermarkText, setWatermarkText] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    setIsUploading(true);
    try {
      const response = await uploadImage(selectedFile, applyWatermark, watermarkText);
      setResult(response);
      toast.success('Image fingerprinted successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to upload image');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Upload Area */}
      <div className="glass rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <FiUploadCloud className="text-indigo-400 mr-3" />
          Upload Image
        </h2>
        
        <div
          {...getRootProps()}
          className={`file-drop-zone rounded-2xl p-12 text-center cursor-pointer ${
            isDragActive ? 'dragover' : ''
          }`}
        >
          <input {...getInputProps()} />
          <FiImage className="text-6xl text-indigo-400/50 mx-auto mb-4" />
          <p className="text-white/80 text-lg mb-2">
            {isDragActive ? 'Drop your image here' : 'Drop your image here or click to browse'}
          </p>
          <p className="text-white/50 text-sm">Supports: JPG, PNG, WebP (Max 10MB)</p>
        </div>

        {/* Options */}
        <div className="mt-6 space-y-4">
          <label className="flex items-center space-x-3 text-white cursor-pointer">
            <input
              type="checkbox"
              checked={applyWatermark}
              onChange={(e) => setApplyWatermark(e.target.checked)}
              className="w-5 h-5 rounded text-indigo-500 focus:ring-indigo-500"
            />
            <span>Apply Watermark</span>
          </label>
          {applyWatermark && (
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="Watermark text"
              className="w-full px-4 py-2 rounded-xl bg-white/10 text-white placeholder-white/50 border border-white/20 focus:border-indigo-400 focus:outline-none"
            />
          )}
        </div>

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>Processing...</>
          ) : (
            <>
              <FiUploadCloud className="inline mr-2" />
              Generate Fingerprint
            </>
          )}
        </button>
      </div>

      {/* Result Display */}
      <div className="glass rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">
          Fingerprint Result
        </h2>
        
        {result ? (
          <div className="animate-fade-in">
            {/* Preview */}
            {preview && (
              <div className="mb-6">
                <img src={preview} alt="Preview" className="w-full rounded-2xl shadow-2xl" />
              </div>
            )}

            {/* Hashes */}
            <div className="space-y-3">
              <div className="hash-display rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Perceptual Hash</div>
                <div className="text-sm break-all">{result.fingerprint?.perceptual_hash}</div>
              </div>
              <div className="hash-display rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Average Hash</div>
                <div className="text-sm break-all">{result.fingerprint?.average_hash}</div>
              </div>
            </div>

            {/* Success Badge */}
            <div className="mt-6 bg-gradient-to-r from-green-500/20 to-green-500/10 border border-green-500 rounded-2xl p-4 text-center">
              <FiCheck className="text-green-500 text-2xl mx-auto mb-2" />
              <p className="text-green-500 font-semibold">Fingerprint Stored Successfully!</p>
              <p className="text-xs text-gray-400 mt-1">ID: {result.image_id}</p>
            </div>

            {/* Download Button */}
            <button
              onClick={async () => {
                if (result.filename) {
                  try {
                    // Fetch the image as blob
                    const response = await fetch(`http://localhost:8000/static/uploads/${result.filename}`);
                    const blob = await response.blob();
                    
                    // Create blob URL and trigger download
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = result.original_filename || result.filename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    
                    // Clean up the blob URL
                    window.URL.revokeObjectURL(url);
                  } catch (error) {
                    toast.error('Failed to download image');
                  }
                }
              }}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center"
            >
              <FiDownload className="mr-2" />
              Download Fingerprinted Image
            </button>
          </div>
        ) : (
          <div className="text-center py-12">
            <FiImage className="text-6xl text-white/20 mx-auto mb-4" />
            <p className="text-white/50">Upload an image to see its fingerprint</p>
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-black/50 rounded-3xl flex items-center justify-center">
            <div className="text-white">Processing...</div>
          </div>
        )}
      </div>
    </div>
  );
}