import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bike, Shield, Wrench, CheckCircle, ArrowRight, Activity, Gauge, Clock } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import BikeInspectionSvg from '../components/BikeInspectionSvg';

const Home = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const handleDemo = async (targetRole) => {
    const email = targetRole === 'DEALER' ? 'dealer@ridecare.io' : 'client@ridecare.io';
    const res = await login({ email, password: 'password123' });
    if (res.success) {
      navigate(targetRole === 'DEALER' ? '/dealer' : '/client');
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/20 via-chassis-950 to-chassis-950" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold uppercase tracking-wider">
                <Wrench className="w-3.5 h-3.5" /> Next-Gen 2-Wheeler Garage OS
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Precision Care for Every <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-brand-600">Two-Wheeler</span>.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Connect bike owners with verified motorcycle workshops. Real-time digital job cards, visual vehicle diagnostics, transparent repair quotes, and instant bay scheduling.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                {!isAuthenticated ? (
                  <>
                    <Button
                      size="lg"
                      variant="primary"
                      icon={Bike}
                      onClick={() => handleDemo('CLIENT')}
                    >
                      Test as Client (Bike Owner)
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      icon={Shield}
                      onClick={() => handleDemo('DEALER')}
                    >
                      Test as Dealer (Workshop)
                    </Button>
                  </>
                ) : (
                  <Link to={role === 'DEALER' ? '/dealer' : '/client'}>
                    <Button size="lg" variant="primary" icon={ArrowRight}>
                      Go to Your {role === 'DEALER' ? 'Workshop Dashboard' : 'Client Garage'}
                    </Button>
                  </Link>
                )}
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-chassis-800">
                <div>
                  <p className="text-2xl font-bold text-white font-mono">14,200+</p>
                  <p className="text-xs text-slate-400">Bikes Serviced</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-brand-400 font-mono">99.4%</p>
                  <p className="text-xs text-slate-400">On-Time Delivery</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-nitro-500 font-mono">450+</p>
                  <p className="text-xs text-slate-400">Partner Garages</p>
                </div>
              </div>
            </div>

            {/* Interactive SVG Diagram Preview */}
            <div className="lg:col-span-5">
              <BikeInspectionSvg />
            </div>

          </div>
        </div>
      </section>

      {/* Dual Role Feature Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-white tracking-tight">Engineered for Both Sides of the Bay</h2>
          <p className="text-slate-400 text-sm mt-2">Whether you ride a superbike or operate a multi-bay workshop, RideCare streamlines the entire service lifecycle.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Client Persona Card */}
          <Card glow={true} className="relative overflow-hidden">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-brand-400 font-bold uppercase tracking-wider">For Bike Owners</span>
                <h3 className="text-xl font-bold text-white">Client Portal</h3>
              </div>
            </div>

            <p className="text-sm text-slate-300 mb-6">
              Track your motorcycle's health, book scheduled maintenance, and approve part replacements from your phone.
            </p>

            <ul className="space-y-3 text-xs text-slate-300 mb-6">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-brand-400 shrink-0" />
                Live Job Card Status Tracking (Inspection &rarr; Quality Check &rarr; Ready)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-brand-400 shrink-0" />
                Digital Service Logbook & Warranty Records
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-brand-400 shrink-0" />
                Transparent Itemized Estimates before Work Begins
              </li>
            </ul>

            <Button
              variant="outline"
              size="md"
              className="w-full"
              onClick={() => handleDemo('CLIENT')}
            >
              Open Client Demo View
            </Button>
          </Card>

          {/* Dealer Persona Card */}
          <Card className="relative overflow-hidden border-cyan-500/30 hover:border-cyan-500/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">For Service Centers</span>
                <h3 className="text-xl font-bold text-white">Dealer & Workshop Portal</h3>
              </div>
            </div>

            <p className="text-sm text-slate-300 mb-6">
              Run your two-wheeler service floor efficiently with bay management, inventory sync, and digital diagnostic diagrams.
            </p>

            <ul className="space-y-3 text-xs text-slate-300 mb-6">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                Visual SVG Component Inspection for Technicians
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                Spare Parts Inventory & Low-Stock Alerts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                Real-Time Bay Allocation & Revenue Analytics
              </li>
            </ul>

            <Button
              variant="secondary"
              size="md"
              className="w-full border-cyan-500/40 text-cyan-300 hover:bg-cyan-950"
              onClick={() => handleDemo('DEALER')}
            >
              Open Dealer Demo View
            </Button>
          </Card>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Live Bay Tracking" icon={Activity}>
            <p className="text-xs text-slate-400">
              Watch your bike move from wash station to mechanic lift in real-time with automatic milestone notifications.
            </p>
          </Card>
          <Card title="OEM Parts Assurance" icon={Gauge}>
            <p className="text-xs text-slate-400">
              Every spark plug, disc pad, and filter is scanned and logged directly against the manufacturer catalog.
            </p>
          </Card>
          <Card title="Instant Job Estimates" icon={Clock}>
            <p className="text-xs text-slate-400">
              No surprise bills. Review parts cost and labor breakdown before work starts with one-tap digital approvals.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
