import React from 'react';

const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-[#020617] py-20 mt-20">
      <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center font-black">
              A
            </div>
            <span className="text-lg font-bold tracking-tighter">AnuNextGen</span>
          </div>
          <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
            The all-in-one enterprise operating system designed for modern multi-tenant organizations.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold mb-6 text-sm">Product</h4>
          <ul className="space-y-4 text-sm text-gray-500">
            <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Enterprise</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 text-sm">Company</h4>
          <ul className="space-y-4 text-sm text-gray-500">
            <li><a href="#" className="hover:text-white transition-colors">About</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 text-sm">Legal</h4>
          <ul className="space-y-4 text-sm text-gray-500">
            <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-6 mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-xs text-gray-600">© 2026 AnuNextGen. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="text-xs text-gray-600 hover:text-white transition-colors">Twitter</a>
          <a href="#" className="text-xs text-gray-600 hover:text-white transition-colors">LinkedIn</a>
          <a href="#" className="text-xs text-gray-600 hover:text-white transition-colors">GitHub</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
