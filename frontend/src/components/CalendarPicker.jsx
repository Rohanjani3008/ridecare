import React, { useState, useEffect } from 'react';
import { bookingAPI } from '../services/api';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Check, Sun, Sunset, Moon } from 'lucide-react';
import Loader from './Loader';

const CalendarPicker = ({ selectedDate, onDateChange, selectedSlot, onSlotChange }) => {
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  // Generate next 30 days (Strictly today + 29 days, past dates impossible)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 29);

  const todayIso = today.toISOString().split('T')[0];
  const maxIso = maxDate.toISOString().split('T')[0];

  const availableDays = Array.from({ length: 30 }).map((_, index) => {
    const d = new Date(today);
    d.setDate(today.getDate() + index);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateString = `${yyyy}-${mm}-${dd}`;
    return {
      date: d,
      dateString,
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      monthName: d.toLocaleDateString('en-US', { month: 'short' }),
      isToday: index === 0,
      index,
    };
  });

  // Sync weekOffset if selectedDate is in another page
  useEffect(() => {
    if (!selectedDate) return;
    const foundIndex = availableDays.findIndex((d) => d.dateString === selectedDate);
    if (foundIndex !== -1) {
      const targetOffset = Math.floor(foundIndex / 7);
      if (targetOffset !== weekOffset && targetOffset <= 4) {
        setWeekOffset(targetOffset);
      }
    }
  }, [selectedDate]);

  // Fetch slots whenever selectedDate changes
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDate) return;
      setLoadingSlots(true);
      try {
        const res = await bookingAPI.getSlots(selectedDate);
        setSlots(res.slots || []);
        // Auto-select first available slot if none selected
        if (!selectedSlot && res.slots?.length > 0) {
          const firstAvailable = res.slots.find((s) => s.available);
          if (firstAvailable && onSlotChange) {
            onSlotChange(firstAvailable.id, firstAvailable.time);
          }
        }
      } catch (err) {
        console.error('Failed to load slots:', err);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDate]);

  // Visible days chunk (7 days at a time)
  const maxOffset = Math.floor((availableDays.length - 1) / 7); // 4
  const visibleDays = availableDays.slice(weekOffset * 7, Math.min((weekOffset + 1) * 7, availableDays.length));

  const getPeriodIcon = (period) => {
    if (period === 'Morning') return <Sun className="w-3.5 h-3.5 text-amber-400" />;
    if (period === 'Afternoon') return <Sunset className="w-3.5 h-3.5 text-brand-400" />;
    return <Moon className="w-3.5 h-3.5 text-cyan-400" />;
  };

  const handleManualDateChange = (e) => {
    const val = e.target.value;
    if (val) {
      onDateChange(val);
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Carousel Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-brand-500" />
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Select Service Date (~30 Days Window)
            </label>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick HTML Date Input for direct jump with min/max validation */}
            <input
              type="date"
              min={todayIso}
              max={maxIso}
              value={selectedDate || todayIso}
              onChange={handleManualDateChange}
              className="bg-chassis-950 border border-chassis-800 text-slate-300 text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-brand-500 font-mono"
            />

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={weekOffset === 0}
                onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
                className="p-1 rounded-md bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                title="Previous days"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono text-slate-400 px-1 whitespace-nowrap">
                {weekOffset + 1} / {maxOffset + 1}
              </span>
              <button
                type="button"
                disabled={weekOffset === maxOffset}
                onClick={() => setWeekOffset((prev) => Math.min(maxOffset, prev + 1))}
                className="p-1 rounded-md bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                title="Next days"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Date Tiles Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {visibleDays.map((d) => {
            const isSelected = selectedDate === d.dateString;
            return (
              <button
                key={d.dateString}
                type="button"
                data-no-hover-fx=""
                onClick={() => onDateChange(d.dateString)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all duration-200 ${
                  isSelected
                    ? 'bg-gradient-to-b from-brand-500 to-brand-600 border-brand-400 text-white shadow-glow'
                    : 'bg-chassis-950 border-chassis-800 text-slate-400 hover:border-chassis-700 hover:text-slate-200'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  {d.isToday ? 'Today' : d.dayName}
                </span>
                <span className={`text-base font-extrabold my-0.5 ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                  {d.dayNumber}
                </span>
                <span className="text-[9px] font-medium opacity-80">{d.monthName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slots Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-500" />
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Available Workshop Bay Slots ({selectedDate})
            </label>
          </div>
          <span className="text-[11px] text-slate-400">90-minute express service bay</span>
        </div>

        {loadingSlots ? (
          <div className="p-6 bg-chassis-950 rounded-xl border border-chassis-800 flex items-center justify-center">
            <Loader size="sm" message="Fetching live bay availability..." />
          </div>
        ) : slots.length === 0 ? (
          <div className="p-6 bg-chassis-950 rounded-xl border border-chassis-800 text-center text-xs text-slate-400">
            No service bays available for this date. Please select another date.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {slots.map((slot) => {
              const isSelected = selectedSlot === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => onSlotChange(slot.id, slot.time)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    !slot.available
                      ? 'bg-chassis-950/40 border-chassis-900 opacity-40 cursor-not-allowed'
                      : isSelected
                      ? 'bg-brand-500/15 border-brand-500 shadow-glow text-white'
                      : 'bg-chassis-950 border-chassis-800 text-slate-300 hover:border-chassis-700'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {getPeriodIcon(slot.period)}
                      <span className={isSelected ? 'text-white' : 'text-slate-200'}>{slot.time}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block font-mono">{slot.bay}</span>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center text-white shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                  )}

                  {!slot.available && (
                    <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider">
                      Booked
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarPicker;
