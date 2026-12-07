import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Bike, Shield, AlertCircle, User, Mail, Key, CheckCircle2 } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const Signup = () => {
  const [role, setRole] = useState('CLIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = role === 'DEALER' ? 'Workshop name is required' : 'Full name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    const result = await signup({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setIsSubmitting(false);

    if (result.success) {
      // Redirect to the appropriate dashboard
      navigate(role === 'DEALER' ? '/dealer' : '/client', { replace: true });
    } else {
      setServerError(result.error || 'Signup failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 shadow-glow mb-1">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Join <span className="text-brand-500">RideCare</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Create your account as a Bike Owner or Workshop Partner
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setRole('CLIENT');
              setErrors({});
            }}
            className={`p-4 rounded-xl border text-left transition-all duration-200 ${
              role === 'CLIENT'
                ? 'bg-brand-500/10 border-brand-500 shadow-glow text-white'
                : 'bg-chassis-900 border-chassis-800 text-slate-400 hover:border-chassis-700 hover:text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Bike className={`w-5 h-5 ${role === 'CLIENT' ? 'text-brand-400' : 'text-slate-500'}`} />
              {role === 'CLIENT' && <CheckCircle2 className="w-4 h-4 text-brand-400" />}
            </div>
            <h4 className="text-sm font-bold text-slate-100">Bike Owner</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Manage bikes & digital job cards</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('DEALER');
              setErrors({});
            }}
            className={`p-4 rounded-xl border text-left transition-all duration-200 ${
              role === 'DEALER'
                ? 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/20 text-white'
                : 'bg-chassis-900 border-chassis-800 text-slate-400 hover:border-chassis-700 hover:text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Shield className={`w-5 h-5 ${role === 'DEALER' ? 'text-cyan-400' : 'text-slate-500'}`} />
              {role === 'DEALER' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
            </div>
            <h4 className="text-sm font-bold text-slate-100">Workshop Dealer</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Manage bays, repairs & billing</p>
          </button>
        </div>

        <Card data-no-hover-fx="">
          {serverError && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800/80 rounded-lg text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Name Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {role === 'DEALER' ? 'Workshop / Garage Business Name' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: null });
                  }}
                  placeholder={role === 'DEALER' ? 'Apex Speed Moto Works' : 'Rahul Sharma'}
                  className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                    errors.name
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-chassis-800 focus:border-brand-500'
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-[11px] text-red-400 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: null });
                  }}
                  placeholder="name@example.com"
                  className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-chassis-800 focus:border-brand-500'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-red-400 mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors({ ...errors, password: null });
                    }}
                    placeholder="Min. 6 chars"
                    className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                      errors.password
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-chassis-800 focus:border-brand-500'
                    }`}
                  />
                </div>
                {errors.password && (
                  <p className="text-[11px] text-red-400 mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
                    }}
                    placeholder="Repeat password"
                    className={`w-full bg-chassis-950 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors ${
                      errors.confirmPassword
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-chassis-800 focus:border-brand-500'
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-[11px] text-red-400 mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isSubmitting}
              icon={UserPlus}
            >
              Register as {role === 'DEALER' ? 'Workshop Dealer' : 'Bike Owner'}
            </Button>
          </form>

          {/* Login Link */}
          <p className="text-center text-xs text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </Card>

      </div>
    </div>
  );
};

export default Signup;
