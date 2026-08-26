import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { bookingAPI } from '../../services/api';
import { Calendar, Plus, Wrench, Search, Filter, ArrowRight, RotateCcw, FileText, Bike, Clock, ChevronRight, Check } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import BookingStatusBadge from '../../components/BookingStatusBadge';

const STATUS_FILTERS = ['ALL', 'Requested', 'Confirmed', 'In Service', 'Completed', 'Delivered'];

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [invoiceToast, setInvoiceToast] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const data = await bookingAPI.getBookings();
        setBookings(data || []);
      } catch (err) {
        setError('Failed to load bookings. Please try again.');
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const handleDownloadInvoice = (bookingId) => {
    setInvoiceToast(`Invoice #${bookingId} download initiated (Payment & Invoice generation ready).`);
    setTimeout(() => {
      setInvoiceToast(null);
    }, 3000);
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.vehicle?.model?.toLowerCase().includes(q) ||
      b.vehicle?.regNumber?.toLowerCase().includes(q) ||
      b.serviceType?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Loading your service appointments & job cards..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-chassis-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Client Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Service Bookings & Job Cards</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track active repair statuses, bay milestones, invoices, and past maintenance records.
          </p>
        </div>

        <Link to="/client/bookings/new">
          <Button variant="primary" size="md" icon={Plus}>
            Book New Service Bay
          </Button>
        </Link>
      </div>

      {invoiceToast && (
        <div className="p-3.5 bg-emerald-950/80 border border-emerald-800 rounded-xl text-emerald-300 text-xs flex items-center gap-2.5 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{invoiceToast}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-chassis-900 border border-chassis-800 p-4 rounded-xl">
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                statusFilter === s
                  ? 'bg-brand-500 text-white shadow-glow'
                  : 'bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, bike, plate..."
            className="w-full bg-chassis-950 border border-chassis-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Bookings List / Table */}
      {filteredBookings.length === 0 ? (
        <Card className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center mx-auto mb-4 text-brand-400">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No service bookings found</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-2 mb-6">
            {statusFilter !== 'ALL' || searchQuery
              ? 'No appointments match the selected filter criteria.'
              : 'You have not booked any garage service bays yet.'}
          </p>
          <Link to="/client/bookings/new">
            <Button variant="primary" size="md" icon={Plus}>
              Schedule Your First Service
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className="bg-chassis-900 border border-chassis-800 hover:border-chassis-700 rounded-2xl p-5 shadow-card-dark transition-all duration-200"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Left Info: Vehicle + Booking Meta */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center shrink-0">
                    <Bike className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono font-bold text-white text-sm">{b.id}</span>
                      <BookingStatusBadge status={b.status} size="sm" />
                      {b.pickupDrop && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                          Pickup & Drop Valet
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-100">
                      {b.vehicle?.make} {b.vehicle?.model}
                      <span className="text-xs font-mono font-semibold text-slate-400 ml-2">
                        ({b.vehicle?.regNumber})
                      </span>
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1 text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-brand-500" />
                        {b.date} • {b.slotTime}
                      </span>
                      <span>Service: <strong className="text-brand-400">{b.serviceType}</strong></span>
                      <span>Workshop: <strong className="text-slate-300">{b.workshopName}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Right Actions & Estimate */}
                <div className="flex items-center justify-between lg:justify-end gap-4 border-t lg:border-t-0 border-chassis-800 pt-3 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Estimate</span>
                    <span className="text-base font-mono font-bold text-white">₹{b.estimatedCost?.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={FileText}
                      onClick={() => handleDownloadInvoice(b.id)}
                      title="Download Tax Invoice"
                      className="hidden sm:inline-flex"
                    >
                      Invoice
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      icon={RotateCcw}
                      onClick={() => navigate('/client/bookings/new')}
                      title="Re-book this service"
                      className="hidden md:inline-flex"
                    >
                      Re-book
                    </Button>

                    <Link to={`/client/bookings/${b.id}`}>
                      <Button variant="primary" size="sm" icon={ChevronRight}>
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingHistory;
