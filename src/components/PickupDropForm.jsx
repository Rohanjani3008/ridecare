import React from 'react';
import { MapPin, Phone, Building, Navigation, FileText } from 'lucide-react';

const PickupDropForm = ({ data = {}, onChange = () => {} }) => {
  const handleChange = (field, value) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  return (
    <div className="bg-chassis-950/80 border border-brand-500/30 rounded-xl p-5 space-y-4 animate-fadeIn">
      <div className="flex items-center gap-2 pb-2 border-b border-chassis-800">
        <MapPin className="w-4 h-4 text-brand-500" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-400">
          Doorstep Pickup & Return Address Details
        </h4>
      </div>

      {/* Street Address */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">
          Flat / House / Building & Street Address *
        </label>
        <div className="relative">
          <Building className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            required
            value={data.street || ''}
            onChange={(e) => handleChange('street', e.target.value)}
            placeholder="e.g. Flat 402, Skyline Residency, Baner Rd"
            className="w-full bg-chassis-900 border border-chassis-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Landmark & City */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Nearby Landmark
          </label>
          <div className="relative">
            <Navigation className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              value={data.landmark || ''}
              onChange={(e) => handleChange('landmark', e.target.value)}
              placeholder="e.g. Opposite D-Mart"
              className="w-full bg-chassis-900 border border-chassis-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            City & Pincode *
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={data.city || 'Pune'}
              onChange={(e) => handleChange('city', e.target.value)}
              placeholder="City"
              className="w-full bg-chassis-900 border border-chassis-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
            <input
              type="text"
              required
              value={data.pincode || ''}
              onChange={(e) => handleChange('pincode', e.target.value)}
              placeholder="Pincode"
              className="w-full bg-chassis-900 border border-chassis-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      {/* Contact Phone & Instructions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Pickup Contact Phone *
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="tel"
              required
              value={data.phone || ''}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full bg-chassis-900 border border-chassis-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Special Driver Instructions
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              value={data.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="e.g. Call 10 mins before arrival"
              className="w-full bg-chassis-900 border border-chassis-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PickupDropForm;
