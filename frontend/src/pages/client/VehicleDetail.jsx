import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { vehicleAPI } from '../../services/api';
import { Bike, ArrowLeft, Calendar, ShieldCheck, Wrench, CheckCircle2, AlertTriangle, BookOpen, Clock, Zap, Gauge, Activity } from 'lucide-react';

import VehicleDiagram from '../../components/VehicleDiagram';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const VehicleDetail = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [guidance, setGuidance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('diagram'); // 'diagram' | 'guidance'

  useEffect(() => {
    const fetchVehicleData = async () => {
      try {
        setLoading(true);
        const [vehData, guidanceData] = await Promise.all([
          vehicleAPI.getVehicleById(id),
          vehicleAPI.getVehicleGuidance(id),
        ]);
        setVehicle(vehData);
        setGuidance(guidanceData);
      } catch (err) {
        setError('Failed to retrieve vehicle details.');
        console.error('Error fetching vehicle details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchVehicleData();
    }
  }, [id]);

  const handleIssueReported = (partId, description) => {
    if (!vehicle) return;
    const updatedParts = {
      ...(vehicle.partStatuses || {}),
      [partId]: {
        status: 'Issue reported',
        note: description,
        reportedAt: new Date().toISOString(),
        wear: 'Inspection Flagged',
      },
    };
    setVehicle({
      ...vehicle,
      partStatuses: updatedParts,
      healthScore: Math.max(60, (vehicle.healthScore || 100) - 10),
    });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader size="lg" message="Loading motorcycle telemetry & diagnostics..." />
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-4 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-sm max-w-md mx-auto">
          {error || 'Vehicle not found'}
        </div>
        <Link to="/client/vehicles">
          <Button variant="secondary" size="md" icon={ArrowLeft}>
            Return to My Vehicles
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Navigation & Header */}
      <div className="space-y-4">
        <Link
          to="/client/vehicles"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Two-Wheelers
        </Link>

        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-6 shadow-card-dark flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-glow shrink-0">
              <Bike className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-wider font-bold text-brand-400">
                  {vehicle.make}
                </span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-chassis-950 border border-chassis-800 text-slate-200">
                  {vehicle.regNumber}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{vehicle.model}</h1>
              <p className="text-xs text-slate-400 mt-1">
                Model Year {vehicle.year} • Color: <span className="text-slate-300 font-semibold">{vehicle.color || 'Standard'}</span>
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-chassis-800 pt-4 md:pt-0 md:pl-6">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Health Score</span>
              <span className="text-2xl font-bold font-mono text-emerald-400">{vehicle.healthScore || 92}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Odometer</span>
              <span className="text-2xl font-bold font-mono text-white">{vehicle.odometer || 6400} <span className="text-xs text-slate-400">km</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-3 border-b border-chassis-800 pb-2">
        <button
          onClick={() => setActiveTab('diagram')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
            activeTab === 'diagram'
              ? 'bg-brand-500 text-white shadow-glow'
              : 'text-slate-400 hover:text-white hover:bg-chassis-900'
          }`}
        >
          <Wrench className="w-4 h-4" /> Interactive Vehicle Diagram
        </button>

        <button
          onClick={() => setActiveTab('guidance')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
            activeTab === 'guidance'
              ? 'bg-brand-500 text-white shadow-glow'
              : 'text-slate-400 hover:text-white hover:bg-chassis-900'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Service Guidance & Intervals
        </button>
      </div>

      {/* Tab 1: Interactive SVG Diagram */}
      {activeTab === 'diagram' && (
        <div className="space-y-6">
          <VehicleDiagram
            vehicleId={vehicle.id}
            partStatuses={vehicle.partStatuses || {}}
            onIssueReported={handleIssueReported}
          />
        </div>
      )}

      {/* Tab 2: Service Guidance & Intervals */}
      {activeTab === 'guidance' && guidance && (
        <div className="space-y-8 animate-fadeIn">
          {/* Quick OEM Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card title="Recommended Engine Lubricant" icon={Gauge}>
              <p className="text-sm font-mono font-bold text-brand-400">{guidance.recommendedOil}</p>
              <p className="text-xs text-slate-400 mt-1">OEM recommended synthetic grade for optimal wet-clutch engagement.</p>
            </Card>

            <Card title="Cold Tire Pressure" icon={Activity}>
              <div className="flex justify-between items-center text-xs mt-1">
                <span className="text-slate-300">Front: <strong className="font-mono text-white">{guidance.tirePressure?.front}</strong></span>
                <span className="text-slate-300">Rear: <strong className="font-mono text-white">{guidance.tirePressure?.rear}</strong></span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">Inspect weekly when tires are cold for safety & fuel efficiency.</p>
            </Card>

            <Card title="Factory Diagnostic Standard" icon={ShieldCheck}>
              <p className="text-sm font-bold text-emerald-400">BS-VI / OBD-II Compliant</p>
              <p className="text-xs text-slate-400 mt-1">Compatible with automated workshop ECU scanners.</p>
            </Card>
          </div>

          {/* Service Intervals Table / Cards */}
          <Card data-no-hover-fx="" title="Recommended Service Intervals" subtitle="Structured by mileage and elapsed time" icon={Clock}>
            <div className="space-y-6 mt-4">
              {guidance.intervals?.map((inv, idx) => (
                <div
                  key={idx}
                  className="bg-chassis-950 border border-chassis-800 rounded-xl p-5 hover:border-chassis-700 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-chassis-800">
                    <div>
                      <span className="text-xs font-mono font-bold text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded border border-brand-500/20">
                        {inv.interval}
                      </span>
                      <h4 className="text-base font-bold text-white mt-1.5">{inv.title}</h4>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-chassis-900 text-slate-400 border border-chassis-800">
                      {inv.category}
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-300">
                    {inv.items?.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          {/* Preventative Tips */}
          <Card data-no-hover-fx="" title="Mechanic Pro Tips" icon={Zap}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              {guidance.tips?.map((tip, idx) => (
                <div key={idx} className="p-3.5 bg-chassis-950 rounded-lg border border-chassis-800/80 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 text-xs font-bold font-mono">
                    {idx + 1}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default VehicleDetail;
