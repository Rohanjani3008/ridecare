import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Bike, Wrench, LogIn, LogOut, User, LayoutDashboard, Calendar, Clock, PlusCircle } from 'lucide-react';
import Button from './Button';

const Navbar = () => {
  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-chassis-950/85 backdrop-blur-md border-b border-chassis-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
            <Wrench className="w-5 h-5 text-white transform -rotate-12" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">Ride<span className="text-brand-500">Care</span></span>
            <span className="block text-[10px] uppercase tracking-widest text-slate-400 font-semibold">2-Wheeler Garage</span>
          </div>
        </Link>

        {/* Center Role-Based Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          <Link
            to="/"
            className={`transition-colors ${
              location.pathname === '/' ? 'text-brand-400 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Home
          </Link>

          {/* CLIENT-ONLY NAV LINKS */}
          {isAuthenticated && role === 'CLIENT' && (
            <>
              <Link
                to="/client/vehicles"
                className={`flex items-center gap-1.5 transition-colors ${
                  location.pathname.startsWith('/client/vehicles') ? 'text-brand-400 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Bike className="w-4 h-4 text-brand-500" />
                My Vehicles
              </Link>

              <Link
                to="/client/bookings"
                className={`flex items-center gap-1.5 transition-colors ${
                  location.pathname === '/client/bookings' || location.pathname.startsWith('/client/bookings/') && location.pathname !== '/client/bookings/new'
                    ? 'text-brand-400 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Clock className="w-4 h-4 text-brand-500" />
                My Bookings
              </Link>

              <Link
                to="/client/bookings/new"
                className={`flex items-center gap-1.5 transition-colors ${
                  location.pathname === '/client/bookings/new' ? 'text-brand-400 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Calendar className="w-4 h-4 text-brand-500" />
                Book Service
              </Link>
            </>
          )}

          {/* DEALER-ONLY NAV LINKS */}
          {isAuthenticated && role === 'DEALER' && (
            <>
              <Link
                to="/dealer"
                className={`flex items-center gap-1.5 transition-colors ${
                  location.pathname === '/dealer' ? 'text-cyan-400 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                Workshop Center
              </Link>
              <Link
                to="/dealer/bays"
                className={`flex items-center gap-1.5 transition-colors ${
                  location.pathname === '/dealer/bays' ? 'text-cyan-400 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4 text-cyan-400" />
                Bay Queue & Invoices
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA / User Area */}
        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" icon={LogIn}>
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* User Pill Badge */}
              <div className="flex items-center gap-2.5 bg-chassis-900 border border-chassis-800 px-3 py-1.5 rounded-lg">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                  role === 'DEALER' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                }`}>
                  {role === 'DEALER' ? <Shield className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>

                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-100 leading-tight truncate max-w-[120px]">
                    {user?.name || 'User'}
                  </p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase inline-block ${
                    role === 'DEALER' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {role}
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                icon={LogOut}
                title="Log Out"
                className="text-slate-400 hover:text-red-400 hover:bg-red-950/30"
              >
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
