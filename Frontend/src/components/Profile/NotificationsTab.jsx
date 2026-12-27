import { useState } from 'react';
import { GrNotification } from "react-icons/gr";
import {
    FaCheck,
    FaCheckCircle,
    FaInfoCircle,
    FaExclamationTriangle,
    FaTimesCircle,
} from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';

const NOTIF_TYPE_META = {
    success: { Icon: FaCheckCircle, color: 'text-emerald-700', ring: 'bg-emerald-500/10' },
    info:    { Icon: FaInfoCircle,  color: 'text-[#0021b2]',   ring: 'bg-[#0021b2]/10' },
    warning: { Icon: FaExclamationTriangle, color: 'text-yellow-700', ring: 'bg-yellow-500/10' },
    error:   { Icon: FaTimesCircle, color: 'text-red-700',     ring: 'bg-red-500/10' },
};

const fmtDateTime = (iso) => {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return iso;
    }
};

const NotificationsTab = () => {
    const {
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        unreadCount,
    } = useAuth();

    const [filter, setFilter] = useState('all');

    const visible = filter === 'unread'
        ? notifications.filter((n) => !n.read)
        : notifications;

    return (
        <div className="bg-white">
            <div className="border-l-5 border-l-[#0021b2] pl-4 mb-4 flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-semibold text-black">Notifications</h2>
                {unreadCount > 0 && (
                    <span className="text-sm bg-red-500 text-white px-2.5 py-0.5 rounded-full">
                        {unreadCount} new
                    </span>
                )}
                {unreadCount > 0 && (
                    <button
                        onClick={markAllNotificationsRead}
                        className="ml-auto flex items-center gap-1.5 text-base font-medium text-black hover:text-[#0021b2] transition-colors"
                    >
                        <FaCheck className="w-4 h-4" />
                        Mark all read
                    </button>
                )}
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-white border border-black mb-4 max-w-xs">
                <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`flex-1 text-sm font-medium py-2 transition-colors ${
                        filter === 'all'
                            ? 'bg-[#0021b2] text-white'
                            : 'text-black hover:bg-black/5'
                    }`}
                >
                    All <span className="ml-1">({notifications.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setFilter('unread')}
                    className={`flex-1 text-sm font-medium py-2 transition-colors ${
                        filter === 'unread'
                            ? 'bg-[#0021b2] text-white'
                            : 'text-black hover:bg-black/5'
                    }`}
                >
                    Unread <span className="ml-1">({unreadCount})</span>
                </button>
            </div>

            {visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-14 h-14 rounded-full bg-[#0021b2] flex items-center justify-center mb-4">
                        <GrNotification className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-base font-medium text-black">
                        {filter === 'unread' ? 'All caught up' : 'No notifications yet'}
                    </p>
                    <p className="text-sm text-black mt-1.5 leading-relaxed max-w-xs">
                        {filter === 'unread'
                            ? 'You have no unread notifications.'
                            : 'Updates about your requests will appear here.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-2">
                    {visible.map((n) => {
                        const meta = NOTIF_TYPE_META[n.type] ?? NOTIF_TYPE_META.info;
                        const { Icon, color, ring } = meta;
                        return (
                            <div
                                key={n.id}
                                onClick={() => markNotificationRead(n.id)}
                                className={`flex items-start gap-3 p-3.5 cursor-pointer transition-colors ${
                                    n.read
                                        ? 'bg-white border border-black/20 hover:bg-black/5'
                                        : 'bg-[#0021b2]/10 border border-[#0021b2]/30 hover:bg-[#0021b2]/15'
                                }`}
                            >
                                <div className={`mt-0.5 shrink-0 w-9 h-9 flex items-center justify-center rounded ${ring}`}>
                                    <Icon className={`w-5 h-5 ${color}`} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className={`text-base leading-snug ${n.read ? 'font-normal text-black' : 'font-semibold text-black'}`}>
                                            {n.title}
                                        </p>
                                        {!n.read && (
                                            <span className="shrink-0 mt-1.5 w-2 h-2 rounded-full bg-[#0021b2]" />
                                        )}
                                    </div>
                                    {n.body && (
                                        <p className="text-sm text-black mt-1 leading-snug">
                                            {n.body}
                                        </p>
                                    )}
                                    <p className="text-xs font-mono text-black/70 uppercase tracking-wider mt-1.5">
                                        {fmtDateTime(n.createdAt)}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default NotificationsTab;