'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { FaFingerprint } from 'react-icons/fa';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'glass shadow-lg' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center animate-pulse-glow">
              <FaFingerprint className="text-white text-xl" />
            </div>
            <span className="text-2xl font-bold text-white">BerryHuman</span>
          </div>
          
          <div className="hidden md:flex space-x-8">
            <Link href="/" className="text-white/80 hover:text-white transition-colors">Home</Link>
            <Link href="/demo" className="text-white/80 hover:text-white transition-colors">Live Demo</Link>
            <Link href="/#features" className="text-white/80 hover:text-white transition-colors">Features</Link>
            <Link href="/#how-it-works" className="text-white/80 hover:text-white transition-colors">How It Works</Link>
            <Link href="/#pricing" className="text-white/80 hover:text-white transition-colors">Pricing</Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link href="/demo" className="hidden md:block gradient-bg text-white px-6 py-2 rounded-full hover:shadow-lg transition-all duration-300 font-semibold">
              Launch App
            </Link>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white"
            >
              {isMobileMenuOpen ? <FiX className="text-2xl" /> : <FiMenu className="text-2xl" />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden glass rounded-xl mt-2 p-4">
            <div className="flex flex-col space-y-4">
              <Link href="/" className="text-white/80 hover:text-white transition-colors">Home</Link>
              <Link href="/demo" className="text-white/80 hover:text-white transition-colors">Live Demo</Link>
              <Link href="/#features" className="text-white/80 hover:text-white transition-colors">Features</Link>
              <Link href="/#how-it-works" className="text-white/80 hover:text-white transition-colors">How It Works</Link>
              <Link href="/#pricing" className="text-white/80 hover:text-white transition-colors">Pricing</Link>
              <Link href="/demo" className="gradient-bg text-white px-6 py-2 rounded-full text-center hover:shadow-lg transition-all duration-300 font-semibold">
                Launch App
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}