import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Wrench,
  Bike,
  AlertTriangle,
  Package,
  Clock,
  ExternalLink,
  Settings,
  X,
  CheckCircle2,
  Inbox
} from 'lucide-react';
import { notificationAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

// Helper for relative timestamps
const formatRelativeTime = (isoString) => {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
};

const TYPE_ICONS = {
  stage: { icon: Wrench, color: 'text-brand-400 bg-brand-500/10 border-brand-500/30' },
  booking: { icon: Bike, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
  pickup: { icon: Package, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  alert: { icon: AlertTriangle, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  inventory: { icon: Package, color: 'text-red-400 bg-red-500/10 border-red-500/30' },
  tech: { icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
};

const NotificationBell = ({ role = 'CLIENT' }) => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'unread'
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchNotifications = useCallback(async (silent = true) => {
    if (!silent) setLoading(true);
    try {
      const data = await notificationAPI.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Poll every 20s
  useEffect(() => {
    fetchNotifications(true);
    const interval = setInterval(() => {
      fetchNotifications(true);
    }, 20000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      try {
        await notificationAPI.markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
      } catch (err) {
        console.error('Failed to mark notification as read:', err);
      }
    }

    setIsOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const displayedNotifications = activeTab === 'unread'
    ? notifications.filter((n) => !n.read)
    : notifications;

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View notifications"
        className="relative p-2 rounded-xl bg-chassis-900 border border-chassis-800 text-slate-300 hover:text-white hover:border-chassis-700 transition-all focus:outline-none focus:border-brand-500"
      >
        <Bell className="w-5 h-5" />

        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-500 text-white font-mono font-extrabold text-[10px] flex items-center justify-center shadow-glow animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Floating Notifications Panel */}
      {isOpen && (
        <div className="absolute right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 mt-3 w-[340px] sm:w-[400px] max-w-[calc(100vw-24px)] bg-chassis-900 border border-chassis-800 rounded-2xl shadow-glow z-50 overflow-hidden animate-fadeIn">
          
          {/* Panel Header */}
          <div className="p-4 bg-chassis-950 border-b border-chassis-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-extrabold text-white">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30 font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-brand-500/10 transition-colors"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mark read</span>
                  </button>
                )}

                {role === 'CLIENT' && (
                  <Link
                    to="/client/notifications/preferences"
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-chassis-800 transition-colors"
                    title="Notification Preferences"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`text-xs px-3 py-1 rounded-lg font-semibold transition-all ${
                  activeTab === 'all'
                    ? 'bg-chassis-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setActiveTab('unread')}
                className={`text-xs px-3 py-1 rounded-lg font-semibold transition-all ${
                  activeTab === 'unread'
                    ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
          </div>

          {/* Notification Items List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-chassis-800/80">
            {displayedNotifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-chassis-950 border border-chassis-800 flex items-center justify-center mx-auto text-slate-500">
                  <Inbox className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-300">
                  {activeTab === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Service milestones and repair stage alerts will appear here.
                </p>
              </div>
            ) : (
              displayedNotifications.map((notif) => {
                const typeConfig = TYPE_ICONS[notif.type] || TYPE_ICONS.booking;
                const Icon = typeConfig.icon;

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all hover:bg-chassis-800/40 ${
                      !notif.read ? 'bg-brand-500/5' : 'bg-transparent'
                    }`}
                  >
                    {/* Type Icon */}
                    <div className={`p-2 rounded-xl border shrink-0 mt-0.5 ${typeConfig.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`text-xs font-bold truncate ${!notif.read ? 'text-white' : 'text-slate-300'}`}>
                          {notif.title || 'Notification'}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {formatRelativeTime(notif.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {notif.message}
                      </p>
                    </div>

                    {/* Unread Glow Dot */}
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-1.5 shadow-glow" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Panel Footer */}
          <div className="p-3 bg-chassis-950 border-t border-chassis-800 text-center">
            {role === 'CLIENT' ? (
              <Link
                to="/client/notifications/preferences"
                onClick={() => setIsOpen(false)}
                className="text-[11px] text-brand-400 hover:text-brand-300 font-semibold inline-flex items-center gap-1 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" /> Customize Delivery Channels (SMS / Email)
              </Link>
            ) : (
              <span className="text-[10px] text-slate-500 font-mono">
                Live Workshop Telemetry Sync • Polling every 20s
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
