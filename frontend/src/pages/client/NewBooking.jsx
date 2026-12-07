import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { vehicleAPI, bookingAPI } from '../../services/api';
import { Bike, Wrench, Calendar, Clock, MapPin, CheckCircle2, ArrowLeft, PlusCircle, AlertCircle, Sparkles, Shield, ChevronRight } from 'lucide-react';
import CalendarPicker from '../../components/CalendarPicker';
import PickupDropForm from '../../components/PickupDropForm';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import BookingStatusBadge from '../../components/BookingStatusBadge';
import { useToast } from '../../context/ToastContext';

const SERVICE_TYPES = [
  {
    id: 'Regular Service',
    title: 'Periodic Maintenance Service',
    description: 'Engine oil flush, chain clean & lube, brake caliper tuning, filter blow-out & 24-point health check.',
    priceEstimate: '₹2,200',
    duration: '90 mins',
    icon: Wrench,
    badge: 'Recommended',
  },
  {
    id: 'Repair',
    title: 'Mechanical Repair / Diagnostics',
    description: 'Brake pad overhaul, clutch cable/plate replacement, fork seal repair, or abnormal engine noise diagnosis.',
    priceEstimate: '₹3,400+',
    duration: '2-3 hours',
    icon: Shield,
    badge: 'Diagnostic',
  },
  {
    id: 'Custom',
    title: 'Custom Job / Part Installation',
    description: 'Aftermarket exhaust, crash guard, auxiliary fog lights, performance sprocket or specific part installation.',
    priceEstimate: '₹1,800+',
    duration: 'Variable',
    icon: Sparkles,
    badge: 'Custom',
  },
];

const NewBooking = () => {
  const [searchParams] = useSearchParams();
  const paramVehicleId = searchParams.get('vehicleId');
  const paramServiceType = searchParams.get('serviceType');
  const paramNotes = searchParams.get('notes');

  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState(paramVehicleId || '');
  const [serviceType, setServiceType] = useState(paramServiceType || 'Regular Service');
  const [customNotes, setCustomNotes] = useState(paramNotes || '');
  
  // Date & Slot state
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowString = tomorrow.toISOString().split('T')[0];
  
  const [selectedDate, setSelectedDate] = useState(tomorrowString);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedSlotTime, setSelectedSlotTime] = useState('');

  // Pickup Drop
  const [pickupDrop, setPickupDrop] = useState(false);
  const [pickupAddress, setPickupAddress] = useState({
    street: '',
    landmark: '',
    city: 'Pune',
    pincode: '',
    phone: '',
    notes: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const data = await vehicleAPI.getVehicles();
        setVehicles(data || []);
        if (data && data.length > 0) {
          if (paramVehicleId && data.some((v) => v.id === paramVehicleId)) {
            setSelectedVehicleId(paramVehicleId);
          } else if (!selectedVehicleId) {
            setSelectedVehicleId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load vehicles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [paramVehicleId]);

  const handleSlotChange = (slotId, slotTime) => {
    setSelectedSlot(slotId);
    setSelectedSlotTime(slotTime);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedVehicleId) {
      setError('Please select a motorcycle.');
      return;
    }

    if (!selectedDate || !selectedSlot) {
      setError('Please choose an available appointment date and time slot.');
      return;
    }

    if (pickupDrop && (!pickupAddress.street || !pickupAddress.phone)) {
      setError('Please enter your pickup street address and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        vehicleId: selectedVehicleId,
        date: selectedDate,
        slotId: selectedSlot,
        serviceType,
        customNotes,
        pickupDrop,
        pickupAddress: pickupDrop ? pickupAddress : null,
      };

      const result = await bookingAPI.createBooking(payload);
      setSubmitting(false);
      setCreatedBooking(result);
      toast.success(`Service booking #${result.id} successfully reserved!`, 'Booking Confirmed');
    } catch (err) {
      setSubmitting(false);
      setError(err.response?.data?.message || err.message || 'Failed to submit booking. Please try again.');
      toast.error('Failed to create booking. Please check details.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Preparing service booking portal..." />
      </div>
    );
  }

  // Success Confirmation Screen
  if (createdBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
        <div className="bg-chassis-900 border border-brand-500/40 rounded-2xl p-8 shadow-glow text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold">Booking Confirmed</span>
            <h2 className="text-3xl font-extrabold text-white">Service Appointment Scheduled!</h2>
            <p className="text-sm text-slate-300">
              Your job request has been assigned to <strong className="text-brand-400">{createdBooking.workshopName}</strong>.
            </p>
          </div>

          {/* Booking Summary Box */}
          <div className="bg-chassis-950 rounded-xl p-5 border border-chassis-800 text-left max-w-lg mx-auto space-y-3 text-xs">
            <div className="flex justify-between items-center pb-3 border-b border-chassis-800">
              <span className="text-slate-400">Booking ID</span>
              <span className="font-mono font-bold text-white text-sm">{createdBooking.id}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Vehicle</span>
              <span className="font-bold text-white">
                {createdBooking.vehicle?.make} {createdBooking.vehicle?.model} ({createdBooking.vehicle?.regNumber})
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Scheduled Time</span>
              <span className="font-medium text-slate-200">
                {createdBooking.date} • {createdBooking.slotTime}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Service Category</span>
              <span className="text-brand-400 font-semibold">{createdBooking.serviceType}</span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-chassis-800">
              <span className="text-slate-400">Initial Status</span>
              <BookingStatusBadge status={createdBooking.status} size="sm" />
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to={`/client/bookings/${createdBooking.id}`} className="w-full sm:w-auto">
              <Button variant="primary" size="md" icon={ChevronRight} className="w-full">
                Track Live Booking Progress
              </Button>
            </Link>
            <Link to="/client/bookings" className="w-full sm:w-auto">
              <Button variant="secondary" size="md" className="w-full">
                View All Bookings
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <Link
          to="/client/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bookings
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Book a Service / Repair Bay
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Reserve an express technician lift at our certified garage hub with optional doorstep pickup.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-950/70 border border-red-800 rounded-xl text-red-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* SECTION 1: SELECT VEHICLE */}
        <Card data-no-hover-fx="" title="1. Select Motorcycle from Your Garage" icon={Bike}>
          {vehicles.length === 0 ? (
            <div className="p-4 bg-chassis-950 rounded-xl border border-chassis-800 text-center space-y-3">
              <p className="text-xs text-slate-400">You don't have any registered vehicles yet.</p>
              <Link to="/client/vehicles/new">
                <Button variant="primary" size="sm" icon={PlusCircle}>
                  Register a Vehicle First
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {vehicles.map((v) => {
                const isSelected = selectedVehicleId === v.id;
                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVehicleId(v.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-brand-500/15 border-brand-500 shadow-glow text-white'
                        : 'bg-chassis-950 border-chassis-800 text-slate-400 hover:border-chassis-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                        {v.make}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-brand-400" />}
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 truncate">{v.model}</h4>
                    <p className="text-xs font-mono font-semibold text-brand-400 mt-1">{v.regNumber}</p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* SECTION 2: SELECT SERVICE TYPE */}
        <Card data-no-hover-fx="" title="2. Select Service Type" icon={Wrench}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SERVICE_TYPES.map((st) => {
              const isSelected = serviceType === st.id;
              const Icon = st.icon;
              return (
                <div
                  key={st.id}
                  onClick={() => setServiceType(st.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-brand-500/15 border-brand-500 shadow-glow'
                      : 'bg-chassis-950 border-chassis-800 hover:border-chassis-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-brand-500 text-white' : 'bg-chassis-900 text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-chassis-900 border border-chassis-800 text-slate-400">
                        {st.badge}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{st.title}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{st.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-chassis-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Est. Time: {st.duration}</span>
                    <span className="text-brand-400 font-bold">{st.priceEstimate}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Notes Field */}
          <div className="mt-4 pt-4 border-t border-chassis-800">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Specific Complaints / Diagnostic Notes (Optional):
            </label>
            <textarea
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g. Brake lever feels spongy, slight vibration around 60kmph, please inspect spark plug..."
              className="w-full bg-chassis-950 border border-chassis-800 rounded-lg p-3 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </Card>

        {/* SECTION 3: CALENDAR & TIME SLOTS */}
        <Card data-no-hover-fx="" title="3. Choose Date & Time Slot" icon={Calendar}>
          <CalendarPicker
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            selectedSlot={selectedSlot}
            onSlotChange={handleSlotChange}
          />
        </Card>

        {/* SECTION 4: PICKUP & DROP LOGISTICS */}
        <Card data-no-hover-fx="" title="4. Doorstep Pickup & Return" icon={MapPin}>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-chassis-950 rounded-xl border border-chassis-800">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-white">Need doorstep bike pickup & delivery?</h4>
                <p className="text-xs text-slate-400">
                  A certified valet driver will pick up your motorcycle from your location for ₹150.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupDrop}
                  onChange={(e) => setPickupDrop(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500"></div>
              </label>
            </div>

            {pickupDrop && (
              <PickupDropForm data={pickupAddress} onChange={setPickupAddress} />
            )}
          </div>
        </Card>

        {/* Submit Bar */}
        <div className="p-6 bg-chassis-900 border border-chassis-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Estimated Total Estimate
            </span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold font-mono text-brand-400">
                {serviceType === 'Regular Service' ? '₹2,200' : serviceType === 'Repair' ? '₹3,400' : '₹1,800'}
              </span>
              <span className="text-xs text-slate-400">
                {pickupDrop ? '(Includes ₹150 Pickup/Drop)' : '(Pay at workshop)'}
              </span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={submitting}
            icon={CheckCircle2}
            className="w-full sm:w-auto"
          >
            Confirm & Reserve Service Bay
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewBooking;
