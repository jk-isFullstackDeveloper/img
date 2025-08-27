'use client';

import { motion } from 'framer-motion';
import { FiShield, FiLayers, FiSearch } from 'react-icons/fi';

const features = [
  {
    icon: <FiShield className="text-white text-2xl" />,
    title: 'Platform Verification',
    description: 'Prove any image was processed through your platform, even after social media compression.',
    highlights: ['Facebook/Instagram resilient', 'Original ID recovery', 'Confidence scoring'],
    gradient: 'from-indigo-500 to-purple-500'
  },
  {
    icon: <FiLayers className="text-white text-2xl" />,
    title: '5-Algorithm Fingerprinting',
    description: 'Multiple perceptual hash algorithms ensure robust detection even after heavy modifications.',
    highlights: ['Perceptual hashing', 'Wavelet analysis', 'Color fingerprinting'],
    gradient: 'from-green-500 to-teal-500'
  },
  {
    icon: <FiSearch className="text-white text-2xl" />,
    title: 'Tampering Detection',
    description: 'Instantly detect modifications with percentage accuracy and identify specific changes.',
    highlights: ['0-100% similarity scoring', 'Modification analysis', 'Forensic reporting'],
    gradient: 'from-purple-500 to-pink-500'
  }
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white/5 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            Revolutionary <span className="text-indigo-400">Features</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-300 max-w-3xl mx-auto"
          >
            Advanced image fingerprinting technology that works even after heavy modifications,
            social media compression, and tampering attempts.
          </motion.p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="glass rounded-2xl p-8 hover:shadow-2xl transition-all duration-300"
            >
              <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6`}>
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
              <p className="text-gray-300 mb-6">{feature.description}</p>
              <ul className="space-y-2">
                {feature.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-center text-sm text-gray-400">
                    <span className="text-green-400 mr-2">✓</span>
                    {highlight}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}