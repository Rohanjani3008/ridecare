import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, AlertCircle, Sparkles, Bike, Shield } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user was redirected due to expired session
  const queryParams = new URLSearchParams(location.search);
  const sessionExpired = queryParams.get('session_expired') === 'true';

  const validateForm = () => {
    const newErrors = {};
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    const result = await login({ email: email.trim(), password });
    setIsSubmitting(false);

    if (result.success) {
      // Role is auto-detected from login response!
      const userRole = result.user?.role;
      const defaultRedirect = userRole === 'DEALER' ? '/dealer' : '/client';
      const fromPath = location.state?.from?.pathname;

      // Ensure user is not redirected to a role they don't have
      const targetDestination =
        fromPath && !fromPath.startsWith('/login') ? fromPath : defaultRedirect;

      navigate(targetDestination, { replace: true });
    } else {
      setServerError(result.error || 'Authentication failed. Please try again.');
    }
  };

  const handleQuickFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 shadow-glow mb-1">
            <LogIn className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Sign In to <span className="text-brand-500">RideCare</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Access your 2-wheeler garage dashboard
          </p>
        </div>

        {sessionExpired && (
          <div className="p-3 bg-amber-950/60 border border-amber-800 rounded-xl text-amber-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Your session has expired. Please sign in again.</span>
          </div>
        )}

        <Card data-no-hover-fx="">
          {serverError && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800/80 rounded-lg text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

            {/* Password Field */}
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
                  placeholder="••••••••"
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

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isSubmitting}
              icon={LogIn}
            >
              Sign In
            </Button>
          </form>

          {/* Quick Demo Pre-fill Shortcuts */}
          <div className="mt-6 pt-5 border-t border-chassis-800 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              <span>Quick Demo Accounts</span>
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('client@ridecare.io', 'password123')}
                className="p-2.5 bg-chassis-950 hover:bg-brand-500/10 border border-brand-500/30 hover:border-brand-500 rounded-lg text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-brand-400 font-bold text-xs">
                  <Bike className="w-3.5 h-3.5" /> Client Demo
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate font-mono">client@ridecare.io</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('dealer@ridecare.io', 'password123')}
                className="p-2.5 bg-chassis-950 hover:bg-cyan-500/10 border border-cyan-500/30 hover:border-cyan-500 rounded-lg text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs">
                  <Shield className="w-3.5 h-3.5" /> Dealer Demo
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate font-mono">dealer@ridecare.io</p>
              </button>
            </div>
          </div>

          {/* Signup Link */}
          <p className="text-center text-xs text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand-400 hover:text-brand-300 font-bold hover:underline">
              Create an account
            </Link>
          </p>
        </Card>

      </div>
    </div>
  );
};

export default Login;
