import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Mail,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Save,
  Shield,
  Clock,
  Wrench,
  Bike,
  Sparkles,
  CreditCard,
  Tag
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { notificationAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const NotificationPreferences = () => {
  const [preferences, setPreferences] = useState({
    inApp: true,
    email: true,
    sms: true,
    bookingUpdates: true,
    stageAlerts: true,
    delayNotices: true,
    paymentReminders: true,
    maintenanceAlerts: true,
    promotions: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPrefs = async () => {
      try {
        setLoading(true);
        const data = await notificationAPI.getPreferences();
        if (data) {
          setPreferences((prev) => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.error('Failed to load notification preferences:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrefs();
  }, []);

  const handleToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await notificationAPI.updatePreferences(preferences);
      toast.success('Notification preferences updated successfully!');
    } catch (err) {
      console.error('Failed to save preferences:', err);
      toast.error('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Loading notification settings..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Back Link */}
      <div className="space-y-4">
        <Link
          to="/client/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-chassis-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">
                Account Settings
              </span>
              <span className="text-[10px] bg-brand-500/10 border border-brand-500/30 text-brand-400 font-bold px-2 py-0.5 rounded-full">
                Real-Time Telemetry
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Notification Preferences
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Choose how and when you want to receive service milestones, technician updates, and payment alerts.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={Save}
            isLoading={saving}
            onClick={handleSave}
          >
            Save Changes
          </Button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* SECTION 1: DELIVERY CHANNELS */}
        <Card data-no-hover-fx="" title="Preferred Delivery Channels" icon={Bell}>
          <p className="text-xs text-slate-400 mb-6">
            Select the communication channels you wish to enable for your account.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* In-App */}
            <div
              onClick={() => handleToggle('inApp')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                preferences.inApp
                  ? 'bg-brand-500/10 border-brand-500 text-white shadow-glow'
                  : 'bg-chassis-950 border-chassis-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-brand-500/20 text-brand-400">
                  <Bell className="w-5 h-5" />
                </div>
                <input
                  type="checkbox"
                  checked={preferences.inApp}
                  onChange={() => {}}
                  className="rounded bg-chassis-900 border-chassis-800 text-brand-500 pointer-events-none"
                />
              </div>
              <h3 className="text-sm font-bold text-white">In-App Alerts</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Notification bell badge and live popup snackbars inside RideCare.
              </p>
            </div>

            {/* Email */}
            <div
              onClick={() => handleToggle('email')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                preferences.email
                  ? 'bg-cyan-500/10 border-cyan-500 text-white shadow-glow'
                  : 'bg-chassis-950 border-chassis-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="checkbox"
                  checked={preferences.email}
                  onChange={() => {}}
                  className="rounded bg-chassis-900 border-chassis-800 text-cyan-500 pointer-events-none"
                />
              </div>
              <h3 className="text-sm font-bold text-white">Email Digest</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Detailed job cards, PDF tax invoices, and service completion reports.
              </p>
            </div>

            {/* SMS */}
            <div
              onClick={() => handleToggle('sms')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                preferences.sms
                  ? 'bg-purple-500/10 border-purple-500 text-white shadow-glow'
                  : 'bg-chassis-950 border-chassis-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <input
                  type="checkbox"
                  checked={preferences.sms}
                  onChange={() => {}}
                  className="rounded bg-chassis-900 border-chassis-800 text-purple-500 pointer-events-none"
                />
              </div>
              <h3 className="text-sm font-bold text-white">SMS Instant Text</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                OTP verification, valet arrival notices, and critical delay warnings.
              </p>
            </div>
          </div>
        </Card>

        {/* SECTION 2: NOTIFICATION CATEGORIES */}
        <Card data-no-hover-fx="" title="Notification Categories & Events" icon={Shield}>
          <div className="divide-y divide-chassis-800">
            
            {/* 1. Booking Updates */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mt-0.5">
                  <Bike className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Service Slot & Booking Confirmations
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Receive confirmation when your bay appointment is booked or rescheduled.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.bookingUpdates}
                  onChange={() => handleToggle('bookingUpdates')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

            {/* 2. Live Stage Progression */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-400 mt-0.5">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Live 5-Stage Repair Milestones
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Stage transitions: Inspection → Parts Ordered → Repair → QC → Ready.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.stageAlerts}
                  onChange={() => handleToggle('stageAlerts')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

            {/* 3. Delay & Exception Warnings */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mt-0.5">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Delay Notices & ETA Adjustments
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Proactive alerts if OEM parts shipment or deep engine work extends delivery time.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.delayNotices}
                  onChange={() => handleToggle('delayNotices')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

            {/* 4. Invoices & Payment Reminders */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mt-0.5">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Digital Invoices & Payment Receipts
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Itemized spare parts breakdowns, labor charges, and payment confirmations.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.paymentReminders}
                  onChange={() => handleToggle('paymentReminders')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

            {/* 5. Diagnostic Due Reminders */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Preventive Maintenance & Mileage Health Checks
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Smart reminders when your motorcycle is due for oil flush, brake bleed, or spark plug service.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.maintenanceAlerts}
                  onChange={() => handleToggle('maintenanceAlerts')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

            {/* 6. Promotions & Deals */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 mt-0.5">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Workshop Deals & Promotional Discounts
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Seasonal monsoon service packages, detailing discounts, and free chain-care offers.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={preferences.promotions}
                  onChange={() => handleToggle('promotions')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-chassis-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500 border border-chassis-800"></div>
              </label>
            </div>

          </div>
        </Card>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Link to="/client/bookings">
            <Button variant="ghost" size="md">
              Cancel
            </Button>
          </Link>
          <Button
            variant="primary"
            size="md"
            icon={Save}
            isLoading={saving}
            onClick={handleSave}
          >
            Save Notification Preferences
          </Button>
        </div>

      </form>
    </div>
  );
};

export default NotificationPreferences;
