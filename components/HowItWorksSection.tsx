'use client';

import { motion } from 'framer-motion';

const steps = [
  {
    number: 1,
    title: 'Upload & Fingerprint',
    description: 'Upload your image and our system generates 5 different perceptual hashes, embeds steganographic signatures, and stores everything securely.',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    number: 2,
    title: 'Share Anywhere',
    description: 'Share your image on social media, email, or any platform. Our technology survives compression and modifications.',
    color: 'from-green-500 to-teal-500',
  },
  {
    number: 3,
    title: 'Verify Authenticity',
    description: 'Upload any version of your image to instantly verify its origin, detect modifications, and recover the original platform ID.',
    color: 'from-purple-500 to-pink-500',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            How It <span className="text-indigo-400">Works</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-300 max-w-3xl mx-auto"
          >
            Simple 3-step process to secure and verify your digital images forever
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="text-center"
            >
              <div className={`w-20 h-20 bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center mx-auto mb-6 animate-glow`}>
                <span className="text-2xl font-bold text-white">{step.number}</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
              <p className="text-gray-300">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}