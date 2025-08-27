'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for testing',
    features: [
      '10 images per month',
      'Basic fingerprinting',
      'Platform verification',
      'Email support',
    ],
    buttonText: 'Get Started Free',
    buttonStyle: 'bg-gray-700 hover:bg-gray-600',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'per month',
    description: 'For professionals',
    features: [
      '1,000 images per month',
      'Advanced fingerprinting',
      'API access',
      'Priority support',
      'Custom watermarks',
    ],
    buttonText: 'Start Pro Trial',
    buttonStyle: 'gradient-bg hover:shadow-lg',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For large teams',
    features: [
      'Unlimited images',
      'White-label solution',
      'Dedicated support',
      'Custom integration',
      'SLA guarantee',
    ],
    buttonText: 'Contact Sales',
    buttonStyle: 'border-2 border-gray-500 hover:border-indigo-400',
    popular: false,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="py-20 bg-white/5 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            Simple <span className="text-indigo-400">Pricing</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-300"
          >
            Choose the plan that fits your needs
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`glass rounded-2xl p-8 ${
                plan.popular ? 'border-2 border-indigo-400 transform scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-indigo-500 text-white px-6 py-2 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
              )}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-4">{plan.name}</h3>
                <div className="text-4xl font-bold text-white mb-2">{plan.price}</div>
                {plan.period && <div className="text-gray-400">{plan.period}</div>}
                <div className="text-gray-400 mt-2">{plan.description}</div>
              </div>
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center text-gray-300">
                    <span className="text-green-400 mr-3">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={`w-full ${plan.buttonStyle} text-white py-3 rounded-full font-semibold transition-all`}>
                {plan.buttonText}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}