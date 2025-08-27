import Link from 'next/link';
import { FiTwitter, FiLinkedin, FiGithub } from 'react-icons/fi';
import { FaFingerprint } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-gray-900/50 backdrop-blur-sm text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                <FaFingerprint className="text-white text-xl" />
              </div>
              <span className="text-2xl font-bold">BerryHuman</span>
            </div>
            <p className="text-gray-400 mb-6">
              Revolutionary image fingerprinting technology for the digital age.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-gray-700 rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-colors">
                <FiTwitter />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-700 rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-colors">
                <FiLinkedin />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-700 rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-colors">
                <FiGithub />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">Product</h4>
            <ul className="space-y-3">
              <li><Link href="/#features" className="text-gray-400 hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/#pricing" className="text-gray-400 hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/demo" className="text-gray-400 hover:text-white transition-colors">Demo</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">Support</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Status</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8 mt-12 text-center text-gray-400">
          <p>&copy; 2024 BerryHuman. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}