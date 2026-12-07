import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingAPI } from '../../services/api';
import {
  Calendar,
  Clock,
  Bike,
  Wrench,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FileText,
  User,
  ShieldCheck,
  Send,
  PackageCheck,
  Building,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import BookingStatusBadge from '../../components/BookingStatusBadge';
import PickupDropForm from '../../components/PickupDropForm';
import ProgressTracker from '../../components/ProgressTracker';
import { useToast } from '../../context/ToastContext';

const STEPPER_STAGES = [
  { key: 'Requested', label: 'Requested', icon: Send, description: 'Slot reservation received' },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2, description: 'Bay & tech assigned' },
  { key: 'In Service', label: 'In Service', icon: Wrench, description: 'Active on repair lift' },
  { key: 'Completed', label: 'Completed', icon: ShieldCheck, description: 'Quality inspection passed' },
  { key: 'Delivered', label: 'Delivered', icon: PackageCheck, description: 'Handed over to owner' },
];

const STAGE_ORDER = ['Requested', 'Confirmed', 'In Service', 'Completed', 'Delivered'];

const BookingDetail = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [booking, setBooking] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState('');
  const [showPickupEdit, setShowPickupEdit] = useState(false);
  const [pickupData, setPickupData] = useState({
    street: '',
    landmark: '',
    city: 'Pune',
    pincode: '',
    phone: '',
    notes: '',
  });
  const [updatingPickup, setUpdatingPickup] = useState(false);

  const fetchTrackingAndBooking = useCallback(async (isBackground = false) => {
    if (!id) return;
    if (isBackground) setPolling(true);

    try {
      const [bookingData, trackingData] = await Promise.all([
        bookingAPI.getBookingById(id),
        bookingAPI.getTracking(id).catch(() => null),
      ]);

      setBooking(bookingData);
      if (trackingData) {
        setTracking(trackingData);
      } else if (bookingData?.tracking) {
        setTracking(bookingData.tracking);
      }

      if (bookingData?.pickupAddress) {
        setPickupData(bookingData.pickupAddress);
      }
    } catch (err) {
      if (!isBackground) {
        setError('Booking not found or could not be loaded.');
        console.error('Failed to load booking:', err);
      }
    } finally {
      if (!isBackground) setLoading(false);
      if (isBackground) setPolling(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTrackingAndBooking(false);

    // Live Service Polling every ~15 seconds
    const interval = setInterval(() => {
      fetchTrackingAndBooking(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchTrackingAndBooking]);

  const handleUpdatePickup = async (e) => {
    e.preventDefault();
    if (!booking) return;

    setUpdatingPickup(true);
    try {
      const res = await bookingAPI.requestPickup(booking.id, {
        address: pickupData,
        notes: pickupData.notes || '',
      });
      setBooking(res.booking || { ...booking, pickupDrop: true, pickupAddress: pickupData });
      setShowPickupEdit(false);
      toast.success('Doorstep pickup request updated successfully!', 'Valet Scheduled');
    } catch (err) {
      console.error('Failed to update pickup:', err);
      toast.error('Failed to update pickup request. Please try again.');
    } finally {
      setUpdatingPickup(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader size="lg" message="Loading live service job card & telemetry..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-4 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-sm max-w-md mx-auto">
          {error || 'Booking not found'}
        </div>
        <Link to="/client/bookings">
          <Button variant="secondary" size="md" icon={ArrowLeft}>
            Return to Bookings List
          </Button>
        </Link>
      </div>
    );
  }

  const currentStageIndex = STAGE_ORDER.indexOf(booking.status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Bar */}
      <div className="space-y-4">
        <Link
          to="/client/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Bookings
        </Link>

        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-6 shadow-card-dark flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-bold">
                Job Card #{booking.id}
              </span>
              <BookingStatusBadge status={booking.status} size="sm" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {booking.vehicle?.make} {booking.vehicle?.model}
            </h1>
            <p className="text-xs text-slate-400">
              License Plate: <span className="font-mono font-bold text-slate-200">{booking.vehicle?.regNumber}</span> • Service:{' '}
              <strong className="text-brand-400">{booking.serviceType}</strong>
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Total Cost Estimate</span>
            <span className="text-2xl font-bold font-mono text-emerald-400">
              ₹{booking.estimatedCost?.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* LIVE 5-STAGE REPAIR PROGRESS TRACKER */}
      <ProgressTracker
        tracking={tracking || booking.tracking || { stage: 'Repair' }}
        isPolling={polling}
        onRefresh={() => fetchTrackingAndBooking(true)}
      />

      {/* HORIZONTAL 5-STAGE PROGRESS STEPPER */}
      <Card data-no-hover-fx="" title="Live Service Milestones & Progress" icon={Clock}>
        <div className="pt-2 pb-6">
          <div className="grid grid-cols-5 gap-2 relative">
            {STEPPER_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;
              const isFuture = idx > currentStageIndex;

              return (
                <div key={stage.key} className="flex flex-col items-center text-center relative group">
                  {/* Step Connector Line */}
                  {idx > 0 && (
                    <div
                      className={`absolute top-5 -left-1/2 w-full h-1 -z-0 transition-colors ${
                        idx <= currentStageIndex ? 'bg-brand-500' : 'bg-chassis-800'
                      }`}
                    />
                  )}

                  {/* Step Node Circle */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-all duration-300 ${
                      isCurrent
                        ? 'bg-gradient-to-tr from-brand-600 to-brand-400 text-white ring-4 ring-brand-500/30 shadow-glow scale-110'
                        : isPast
                        ? 'bg-emerald-500 text-white'
                        : 'bg-chassis-950 border border-chassis-800 text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {/* Labels */}
                  <span
                    className={`text-xs font-bold mt-2 ${
                      isCurrent ? 'text-brand-400' : isPast ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                  <span className="text-[10px] text-slate-400 hidden sm:block mt-0.5 max-w-[100px] leading-tight">
                    {stage.description}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestone Note */}
        <div className="p-3.5 bg-chassis-950 rounded-xl border border-chassis-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span>
              Current Stage: <strong className="text-white">{booking.status}</strong> — Assigned to{' '}
              <strong className="text-brand-400">{booking.assignedBay || 'Workshop Lift'}</strong>
            </span>
          </div>
          <span className="text-slate-500 font-mono text-[11px]">
            Slot: {booking.date} • {booking.slotTime}
          </span>
        </div>
      </Card>

      {/* Grid: Service Breakdown & Workshop Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Itemized Service & Parts Bill */}
        <div className="lg:col-span-7 space-y-6">
          <Card data-no-hover-fx="" title="Itemized Job Card & Parts Bill" icon={Wrench}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-chassis-950 text-slate-400 uppercase tracking-wider border-b border-chassis-800">
                  <tr>
                    <th className="px-4 py-2.5">Item / Task Description</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-chassis-800 font-medium">
                  {booking.items?.map((item, idx) => (
                    <tr key={idx} className="hover:bg-chassis-800/30">
                      <td className="px-4 py-3 text-slate-200">{item.name}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase ${
                          item.type === 'parts' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' :
                          item.type === 'service' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                          'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-white">
                        ₹{item.price?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-chassis-700 bg-chassis-950">
                  <tr>
                    <td colSpan={2} className="px-4 py-3 font-bold text-slate-200">
                      Total Estimate (Incl. GST)
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-extrabold text-brand-400 text-sm">
                      ₹{booking.estimatedCost?.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {booking.customNotes && (
              <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800/80 text-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Customer Diagnostic Complaint
                </span>
                <p className="text-slate-300 leading-relaxed italic">"{booking.customNotes}"</p>
              </div>
            )}
          </Card>
        </div>

        {/* Right Col: Workshop & Doorstep Logistics */}
        <div className="lg:col-span-5 space-y-6">
          {/* Workshop Details */}
          <Card title="Workshop Location & Technician" icon={Building}>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-sm">{booking.workshopName}</h4>
                  <p className="text-slate-400 mt-0.5">{booking.workshopAddress || 'Apex Auto Hub, Pune'}</p>
                </div>
              </div>

              <div className="p-3 bg-chassis-950 rounded-lg border border-chassis-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Tech</span>
                  <p className="font-bold text-slate-200">{booking.assignedTechnician || 'Senior Mechanic'}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Bay</span>
                  <p className="font-mono font-bold text-brand-400">{booking.assignedBay}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Doorstep Pickup & Return */}
          <Card title="Doorstep Pickup Logistics" icon={MapPin}>
            {booking.pickupDrop && booking.pickupAddress ? (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-chassis-950 rounded-lg border border-chassis-800 space-y-1.5">
                  <span className="text-[10px] text-cyan-400 uppercase font-bold tracking-wider">Pickup Address</span>
                  <p className="font-semibold text-white">{booking.pickupAddress.street}</p>
                  {booking.pickupAddress.landmark && (
                    <p className="text-slate-400">Landmark: {booking.pickupAddress.landmark}</p>
                  )}
                  <p className="text-slate-400">
                    {booking.pickupAddress.city} - {booking.pickupAddress.pincode}
                  </p>
                  <p className="text-brand-400 font-mono pt-1">📞 {booking.pickupAddress.phone}</p>
                </div>

                {!showPickupEdit ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPickupEdit(true)}
                    className="w-full text-slate-400 hover:text-white"
                  >
                    Update Pickup Address
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-xs text-slate-400">
                  Self-dropoff chosen. Need a doorstep pickup valet instead?
                </p>
                {!showPickupEdit && (
                  <Button variant="outline" size="sm" onClick={() => setShowPickupEdit(true)}>
                    Add Doorstep Pickup (₹150)
                  </Button>
                )}
              </div>
            )}

            {/* Expandable Pickup Form */}
            {showPickupEdit && (
              <form onSubmit={handleUpdatePickup} className="mt-3 pt-3 border-t border-chassis-800 space-y-3">
                <PickupDropForm data={pickupData} onChange={setPickupData} />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setShowPickupEdit(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={updatingPickup}>
                    Save Pickup Request
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
};

export default BookingDetail;
