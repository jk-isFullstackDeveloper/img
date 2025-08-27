'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { verifyImage } from '@/lib/api';
import { FiShield, FiSearch, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import { toast } from '@/components/Toast';

export default function VerifySection() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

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
    maxSize: 10 * 1024 * 1024
  });

  const handleVerify = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verifyImage(selectedFile);
      setResult(response);
      toast.success('Verification complete!');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to verify image');
      console.error(error);
    } finally {
      setIsVerifying(false);
    }
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-500';
    if (percentage >= 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Verify Area */}
      <div className="glass rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <FiShield className="text-green-400 mr-3" />
          Verify Image
        </h2>
        
        <div
          {...getRootProps()}
          className={`file-drop-zone rounded-2xl p-12 text-center cursor-pointer ${
            isDragActive ? 'dragover' : ''
          }`}
        >
          <input {...getInputProps()} />
          <FiSearch className="text-6xl text-green-400/50 mx-auto mb-4" />
          <p className="text-white/80 text-lg mb-2">
            Drop image to verify authenticity
          </p>
          <p className="text-white/50 text-sm">Check if image was processed through our platform</p>
        </div>

        {/* Verify Button */}
        <button
          onClick={handleVerify}
          disabled={!selectedFile || isVerifying}
          className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isVerifying ? (
            <>
              <div className="inline-block animate-spin w-5 h-5 border-3 border-white border-t-transparent rounded-full mr-2"></div>
              Verifying...
            </>
          ) : (
            <>
              <FiShield className="inline mr-2" />
              Verify Authenticity
            </>
          )}
        </button>
      </div>

      {/* Verification Result */}
      <div className="glass rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">
          Verification Result
        </h2>
        
        {result ? (
          <div className="animate-fade-in">
            {/* Match Percentage */}
            <div className="text-center mb-6">
              <div className="relative inline-flex">
                <div className="w-40 h-40 rounded-full border-8 border-gray-700 flex items-center justify-center">
                  <div>
                    <div className={`text-4xl font-bold ${getMatchColor(result.match_percentage)}`}>
                      {result.match_percentage?.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-400">Match</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Platform Badge */}
            {result.platform_verified && (
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl p-6 text-white text-center neon-border mb-6">
                <FiCheckCircle className="text-4xl mx-auto mb-3" />
                <h3 className="text-xl font-bold mb-2">PLATFORM VERIFIED</h3>
                <p className="text-sm opacity-90">This image was processed through BerryHuman</p>
                {result.original_app_image_id && (
                  <p className="text-xs opacity-70 mt-2">Original ID: {result.original_app_image_id}</p>
                )}
              </div>
            )}

            {/* Modifications */}
            {result.detected_modifications && result.detected_modifications.length > 0 && (
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="text-sm font-semibold text-white mb-2 flex items-center">
                  <FiAlertTriangle className="mr-2" />
                  Detection Details
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  {result.detected_modifications.map((mod: string, idx: number) => (
                    <div key={idx} className="flex items-center">
                      <span className="text-yellow-400 mr-2">•</span>
                      {mod}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confidence Level */}
            <div className="mt-4 text-center text-sm text-gray-400">
              Confidence: <span className="text-white font-semibold">{result.confidence || 'High'}</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <FiShield className="text-6xl text-white/20 mx-auto mb-4" />
            <p className="text-white/50">Upload an image to verify its authenticity</p>
          </div>
        )}
      </div>
    </div>
  );
}