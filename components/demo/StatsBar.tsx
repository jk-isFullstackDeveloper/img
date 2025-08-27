'use client';

import { useEffect, useState } from 'react';
import { getFingerprints } from '@/lib/api';
import { FiImage, FiCheckCircle, FiPercent, FiAward } from 'react-icons/fi';

interface StatsBarProps {
  refreshTrigger?: number;
}

export default function StatsBar({ refreshTrigger }: StatsBarProps) {
  const [stats, setStats] = useState({
    totalImages: 0,
    verified: 0,
    detectionRate: 100,
    platformCertified: 0,
  });

  useEffect(() => {
    loadStats();
  }, [refreshTrigger]);

  const loadStats = async () => {
    try {
      const fingerprints = await getFingerprints();
      setStats({
        totalImages: fingerprints.length,
        verified: fingerprints.filter((fp: any) => fp.platform_signature).length,
        detectionRate: 100,
        platformCertified: fingerprints.filter((fp: any) => fp.watermark_applied).length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const statItems = [
    { icon: <FiImage />, label: 'Total Images', value: stats.totalImages, color: 'text-green-400' },
    { icon: <FiCheckCircle />, label: 'Verified', value: stats.verified, color: 'text-indigo-400' },
    { icon: <FiPercent />, label: 'Detection Rate', value: `${stats.detectionRate}%`, color: 'text-yellow-400' },
    { icon: <FiAward />, label: 'Platform Certified', value: stats.platformCertified, color: 'text-pink-400' },
  ];

  return (
    <div className="glass rounded-2xl p-6 mb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {statItems.map((stat, index) => (
          <div key={index} className="text-center">
            <div className={`text-3xl ${stat.color} mb-2`}>{stat.icon}</div>
            <div className="text-3xl font-bold text-white">{stat.value}</div>
            <div className="text-sm text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}