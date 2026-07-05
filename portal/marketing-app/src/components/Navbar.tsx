import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#020617]/80 backdrop-blur-md border-b border-white/5">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center font-black text-xl">
            A
          </div>
          <span className="text-xl font-bold tracking-tighter group-hover:text-blue-400 transition-colors">
            AnuNextGen
          </span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Pricing', 'Security', 'Docs'].map(item => (
            <Link key={item} to={`/${item.toLowerCase()}`} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              {item}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">
            Login
          </Link>
          <Link 
            to="/signup" 
            className="px-6 py-2.5 bg-white text-[#020617] rounded-full font-bold hover:bg-gray-200 transition-all active:scale-95 text-sm"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
