import React from 'react';
import { Wrench, Phone, ShieldCheck, Clock } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-chassis-950 border-t border-chassis-900 text-slate-400 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
                <Wrench className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">RideCare</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The premier digital platform connecting two-wheeler owners with verified, high-tech automotive service centers.
            </p>
          </div>

          <div>
            <h4 className="text-slate-100 font-semibold mb-3 text-xs tracking-wider uppercase">For Riders</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Digital Job Cards</a></li>
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Live Health Diagnostics</a></li>
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Instant Service Estimates</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-100 font-semibold mb-3 text-xs tracking-wider uppercase">For Workshops</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Bay & Inventory Tracker</a></li>
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Automated Customer Invoicing</a></li>
              <li><a href="#features" className="hover:text-brand-400 transition-colors">Visual SVG Inspection Tool</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-100 font-semibold mb-3 text-xs tracking-wider uppercase">Emergency Support</h4>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-brand-500" /> +91 1800-RIDE-CARE
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-brand-500" /> 24/7 Breakdown Assistance
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> OEM Genuine Parts Guaranteed
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-chassis-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} RideCare Technologies. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer">Garage Partner API</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
