'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import UploadSection from '@/components/demo/UploadSection';
import VerifySection from '@/components/demo/VerifySection';
import GallerySection from '@/components/demo/GallerySection';
import StatsBar from '@/components/demo/StatsBar';

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'verify' | 'gallery'>('upload');
  const [refreshStats, setRefreshStats] = useState(0);

  const handleTabChange = (tab: 'upload' | 'verify' | 'gallery') => {
    setActiveTab(tab);
    if (tab === 'gallery') {
      setRefreshStats(prev => prev + 1);
    }
  };

  return (
    <>
      <Navigation />
      <div className="pt-20 pb-10 px-4 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-10 animate-slide-up">
          <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text gradient-bg mb-4">
            Try BerryHuman Live
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Experience our revolutionary image fingerprinting technology. Upload, verify, and track images with military-grade security.
          </p>
        </div>

        {/* Stats Bar */}
        <StatsBar refreshTrigger={refreshStats} />

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="glass rounded-full p-1 inline-flex">
            <button
              onClick={() => handleTabChange('upload')}
              className={`px-8 py-3 rounded-full text-white font-semibold transition-all ${
                activeTab === 'upload' ? 'bg-white/20' : 'text-white/70 hover:text-white'
              }`}
            >
              Upload & Fingerprint
            </button>
            <button
              onClick={() => handleTabChange('verify')}
              className={`px-8 py-3 rounded-full text-white font-semibold transition-all ${
                activeTab === 'verify' ? 'bg-white/20' : 'text-white/70 hover:text-white'
              }`}
            >
              Verify Image
            </button>
            <button
              onClick={() => handleTabChange('gallery')}
              className={`px-8 py-3 rounded-full text-white font-semibold transition-all ${
                activeTab === 'gallery' ? 'bg-white/20' : 'text-white/70 hover:text-white'
              }`}
            >
              Gallery
            </button>
          </div>
        </div>

        {/* Content Sections */}
        <div className="animate-fade-in">
          {activeTab === 'upload' && <UploadSection onSuccess={() => setRefreshStats(prev => prev + 1)} />}
          {activeTab === 'verify' && <VerifySection />}
          {activeTab === 'gallery' && <GallerySection refreshTrigger={refreshStats} />}
        </div>
      </div>
    </>
  );
}