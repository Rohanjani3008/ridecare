import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { vehicleAPI } from '../../services/api';
import { Bike, Shield, PlusCircle, ArrowLeft, AlertCircle, CheckCircle2, Calendar, Hash, Palette } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';

const POPULAR_MAKES = [
  'Royal Enfield',
  'Yamaha',
  'KTM',
  'Honda',
  'Bajaj',
  'Hero MotoCorp',
  'TVS Motor',
  'Kawasaki',
  'Suzuki',
  'Triumph',
  'BMW Motorrad',
  'Harley-Davidson',
  'Ather Energy',
  'Ola Electric',
  'Other'
];

const RegisterVehicle = () => {
  const [make, setMake] = useState('Royal Enfield');
  const [customMake, setCustomMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [regNumber, setRegNumber] = useState('');
  const [color, setColor] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    const finalMake = make === 'Other' ? customMake : make;

    if (!finalMake.trim()) {
      newErrors.make = 'Manufacturer / Make is required';
    }

    if (!model.trim()) {
      newErrors.model = 'Model name is required (e.g. Hunter 350, R15 V4, Duke 250)';
    }

    const yearNum = parseInt(year, 10);
    if (!year || isNaN(yearNum) || yearNum < 1980 || yearNum > new Date().getFullYear() + 1) {
      newErrors.year = `Enter a valid year (1980 - ${new Date().getFullYear() + 1})`;
    }

    if (!regNumber.trim()) {
      newErrors.regNumber = 'Registration number is required';
    } else if (regNumber.trim().length < 4) {
      newErrors.regNumber = 'Please enter a valid registration number (e.g. MH-12-AB-1234)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const finalMake = make === 'Other' ? customMake.trim() : make;
      const result = await vehicleAPI.createVehicle({
        make: finalMake,
        model: model.trim(),
        year: parseInt(year, 10),
        regNumber: regNumber.trim().toUpperCase(),
        color: color.trim() || 'Standard Edition',
      });

      setIsSubmitting(false);
      setSuccess(true);

      setTimeout(() => {
        navigate('/client/vehicles');
      }, 1000);
    } catch (err) {
      setIsSubmitting(false);
      setServerError(
        err.response?.data?.message || err.message || 'Failed to register vehicle. Please try again.'
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Back Link */}
      <Link
        to="/client/vehicles"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Two-Wheelers
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-chassis-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Client Garage</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Register a Two-Wheeler</h1>
        </div>
      </div>

      <Card data-no-hover-fx="">
        {serverError && (
          <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800/80 rounded-lg text-red-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3.5 bg-emerald-950/70 border border-emerald-800/80 rounded-lg text-emerald-300 text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Vehicle successfully registered! Redirecting to your garage...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Make Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Manufacturer / Brand (Make)
            </label>
            <div className="relative">
              <select
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="w-full bg-chassis-950 border border-chassis-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500 appearance-none"
              >
                {POPULAR_MAKES.map((m) => (
                  <option key={m} value={m} className="bg-chassis-900 text-white">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {make === 'Other' && (
              <div className="mt-2">
                <input
                  type="text"
                  placeholder="Enter custom manufacturer name"
                  value={customMake}
                  onChange={(e) => setCustomMake(e.target.value)}
                  className="w-full bg-chassis-950 border border-chassis-800 rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            )}
            {errors.make && <p className="text-[11px] text-red-400 mt-1">{errors.make}</p>}
          </div>

          {/* Model Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Model & Engine Trim
            </label>
            <div className="relative">
              <Bike className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  if (errors.model) setErrors({ ...errors, model: null });
                }}
                placeholder="e.g. Hunter 350 Metro Dapper / Duke 250 / Activa 6G"
                className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                  errors.model ? 'border-red-500 focus:border-red-500' : 'border-chassis-800 focus:border-brand-500'
                }`}
              />
            </div>
            {errors.model && <p className="text-[11px] text-red-400 mt-1">{errors.model}</p>}
          </div>

          {/* Year & Registration Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Manufacturing Year
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="number"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    if (errors.year) setErrors({ ...errors, year: null });
                  }}
                  placeholder="2024"
                  className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                    errors.year ? 'border-red-500 focus:border-red-500' : 'border-chassis-800 focus:border-brand-500'
                  }`}
                />
              </div>
              {errors.year && <p className="text-[11px] text-red-400 mt-1">{errors.year}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Registration Number (License Plate)
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="text"
                  value={regNumber}
                  onChange={(e) => {
                    setRegNumber(e.target.value);
                    if (errors.regNumber) setErrors({ ...errors, regNumber: null });
                  }}
                  placeholder="e.g. MH-12-AB-1909"
                  className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white uppercase placeholder:text-slate-600 focus:outline-none transition-colors ${
                    errors.regNumber ? 'border-red-500 focus:border-red-500' : 'border-chassis-800 focus:border-brand-500'
                  }`}
                />
              </div>
              {errors.regNumber && <p className="text-[11px] text-red-400 mt-1">{errors.regNumber}</p>}
            </div>
          </div>

          {/* Color / Variant */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Color Scheme / Edition (Optional)
            </label>
            <div className="relative">
              <Palette className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Dapper Ash / Racing Blue / Matt Black"
                className="w-full bg-chassis-950 border border-chassis-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3">
            <Link to="/client/vehicles">
              <Button type="button" variant="secondary" size="md">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              icon={PlusCircle}
            >
              Save & Add to Garage
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default RegisterVehicle;
