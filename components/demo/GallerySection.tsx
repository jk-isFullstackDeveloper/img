'use client';

import { useEffect, useState } from 'react';
import { getFingerprints, deleteFingerprint } from '@/lib/api';
import { FiImage, FiTrash2, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import { toast } from '@/components/Toast';

interface GallerySectionProps {
  refreshTrigger?: number;
}

export default function GallerySection({ refreshTrigger }: GallerySectionProps) {
  const [fingerprints, setFingerprints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGallery();
  }, [refreshTrigger]);

  const loadGallery = async () => {
    setLoading(true);
    try {
      const data = await getFingerprints();
      setFingerprints(data);
    } catch (error) {
      toast.error('Failed to load gallery');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this fingerprint?')) return;
    
    try {
      await deleteFingerprint(id);
      toast.success('Image deleted successfully');
      loadGallery();
    } catch (error) {
      toast.error('Failed to delete image');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="glass rounded-3xl p-8">
        <div className="text-center py-12">
          <div className="animate-spin inline-block w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
          <p className="text-white mt-4">Loading gallery...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
        <FiImage className="text-pink-400 mr-3" />
        Fingerprinted Images
      </h2>
      
      {fingerprints.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {fingerprints.map((fp) => (
            <div
              key={fp._id}
              className="glass rounded-2xl overflow-hidden hover:transform hover:scale-105 transition-all cursor-pointer"
            >
              <div className="h-40 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                <FiImage className="text-4xl text-white/50" />
              </div>
              <div className="p-4">
                <p className="text-white font-semibold text-sm truncate">
                  {fp.original_filename || 'Untitled'}
                </p>
                <div className="flex items-center text-gray-400 text-xs mt-1">
                  <FiCalendar className="mr-1" />
                  {new Date(fp.upload_date || Date.now()).toLocaleDateString()}
                </div>
                <div className="mt-3 flex justify-between items-center">
                  <span className="text-xs text-green-400 flex items-center">
                    {fp.watermark_applied && (
                      <>
                        <FiCheckCircle className="mr-1" />
                        Watermarked
                      </>
                    )}
                    {!fp.watermark_applied && 'Original'}
                  </span>
                  <button
                    onClick={() => handleDelete(fp._id)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FiImage className="text-6xl text-white/20 mx-auto mb-4" />
          <p className="text-white/50">No images uploaded yet</p>
        </div>
      )}
    </div>
  );
}