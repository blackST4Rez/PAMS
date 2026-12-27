import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GoInbox } from "react-icons/go";
import { GrLogout, GrNotification, GrServices, GrTransaction } from 'react-icons/gr';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    FaSearch,
    FaCheck,
    FaOutdent,
    FaBars,
    FaUserCircle,
    FaUserCog,
    FaCheckCircle,
    FaExclamationTriangle,
    FaInfoCircle,
    FaTimesCircle,
} from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';
import { useUi } from '../Context/UiContext';
import Loader from './Loader';
import CommandPalette from './CommandPalette';

/* ---------------- helpers ---------------- */

const initials = (name) => {
    if (!name) return '?';
    const parts = String(name).trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p[0]?.toUpperCase() ?? '').join('');
};

const timeAgo = (iso) => {
    if (!iso) return '';
    const then = new Date(iso).getTime();
    if (!Number.isFinite(then)) return '';
    const diff = Math.floor((Date.now() - then) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) {
        const h = Math.floor(diff / 3600);
        return `${h} hour${h === 1 ? '' : 's'} ago`;
    }
    const d = Math.floor(diff / 86400);
    return `${d} day${d === 1 ? '' : 's'} ago`;
};

const isTypingTarget = (el) => {
    if (!el) return false;
    const tag = el.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (el.isContentEditable) return true;
    return false;
};

const NOTIF_TYPE_META = {
    success: { Icon: FaCheckCircle, color: 'text-emerald-400', ring: 'bg-emerald-500/10' },
    info:    { Icon: FaInfoCircle,  color: 'text-[#7c8cff]',    ring: 'bg-[#173ef0]/10' },
    warning: { Icon: FaExclamationTriangle, color: 'text-yellow-400', ring: 'bg-yellow-500/10' },
    error:   { Icon: FaTimesCircle, color: 'text-red-400',      ring: 'bg-red-500/10' },
};

/* ---------------- component ---------------- */

const PageToolbar = () => {
    const {
        user,
        logout,
        notifications = [],
        markNotificationRead,
        markAllNotificationsRead,
    } = useAuth();
    const {
        sidebarCollapsed,
        toggleSidebar,
        openMenu,
    } = useUi();
    const location = useLocation();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [loggingOut, setLoggingOut] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [notifFilter, setNotifFilter] = useState('all');

    const menuRef = useRef(null);
    const notifRef = useRef(null);
    const notifPanelRef = useRef(null);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const visibleNotifs = notifFilter === 'unread'
        ? notifications.filter((n) => !n.read)
        : notifications;

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPaletteOpen(true);
                setMenuOpen(false);
                setNotifOpen(false);
                return;
            }

            if (e.key === 'Escape') {
                if (menuOpen) setMenuOpen(false);
                if (notifOpen) setNotifOpen(false);
                return;
            }

            if (
                e.key === '/' &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !isTypingTarget(e.target)
            ) {
                e.preventDefault();
                setPaletteOpen(true);
                setMenuOpen(false);
                setNotifOpen(false);
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [menuOpen, notifOpen]);

    useEffect(() => {
        const onClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
        setNotifOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!menuOpen) setActiveTab('profile');
    }, [menuOpen]);

    useEffect(() => {
        if (!notifOpen) setNotifFilter('all');
    }, [notifOpen]);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        const isOpen = menuOpen || notifOpen;
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
        };
    }, [menuOpen, notifOpen]);

    const handleLogout = async () => {
        setMenuOpen(false);
        setLoggingOut(true);
        await logout();
        navigate('/login');
    };

    const goToProfileTab = (tab = 'details') => {
        setMenuOpen(false);
        setNotifOpen(false);
        navigate(`/profile?tab=${tab}`);
    };

    const goToNotificationsTab = () => {
        setMenuOpen(false);
        setNotifOpen(false);
        navigate('/profile?tab=notifications');
    };

    const handleNotifClick = (n) => {
        if (!n.read && markNotificationRead) markNotificationRead(n.id);
    };

    const handleMarkAll = () => {
        if (markAllNotificationsRead) markAllNotificationsRead();
    };

    if (!user) return null;

    return (
        <>
            <div
                className="
                    fixed top-0 left-0 right-0 z-40
                    lg:relative lg:top-auto lg:left-auto lg:right-auto lg:z-auto
                    bg-white border-b border-black/10 lg:border-0 lg:bg-transparent
                    px-4 sm:px-6 lg:px-0
                    py-3.5 lg:py-0
                    lg:mb-4
                    flex items-center gap-2 sm:gap-3
                "
            >
                <button
                    type="button"
                    onClick={openMenu}
                    aria-label="Open menu"
                    className="lg:hidden shrink-0 flex items-center justify-center w-9 h-9 text-black hover:bg-black/5 transition-colors"
                >
                    <FaBars className="w-4 h-4" />
                </button>

                {/* Desktop toggle: absolute so it doesn't push the search bar */}
                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 items-center justify-center w-9 h-9 text-black hover:text-[#0021b2] transition-colors z-10"
                    aria-label="Toggle sidebar"
                    title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    <FaOutdent
                        className={`w-4 h-4 sidebar-toggle-icon ${
                            sidebarCollapsed ? 'rotate-180' : 'rotate-0'
                        }`}
                    />
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setPaletteOpen(true);
                        setMenuOpen(false);
                        setNotifOpen(false);
                    }}
                    className="
                        relative flex items-center
                        flex-1 min-w-0 lg:max-w-md
                        lg:ml-12
                        pl-9 pr-2 sm:pr-3 lg:pr-16 py-2
                        bg-white hover:bg-[#1d1d1d17] border border-black/50 transition-all duration-150
                        text-left
                        focus:outline-none focus:ring-2 focus:ring-[#173ef0] focus:ring-inset
                    "
                    aria-label="Open search"
                >
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black pointer-events-none" />
                    <span className="text-black text-md truncate font-semibold">
                        Search…
                    </span>
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-block text-sm italic font-semibold text-black border-2 border-[#0021b2] px-1.5 py-0.5">
                        Ctrl + K
                    </kbd>
                </button>

                <div className="hidden lg:block flex-1" />

                <div className="relative flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0">
                    <div ref={notifRef} className="static">
                        <button
                            type="button"
                            onClick={() => {
                                setNotifOpen((v) => !v);
                                setMenuOpen(false);
                            }}
                            className={`relative w-9 h-9 flex items-center justify-center transition-colors ${
                                notifOpen
                                    ? 'bg-white text-black'
                                    : 'text-black hover:text-[#0021b2]'
                            }`}
                            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
                            aria-expanded={notifOpen}
                            aria-haspopup="dialog"
                        >
                            <GoInbox className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[10px] font-semibold bg-[#0021b2] text-white rounded-full ring-2 ring-white lg:ring-transparent">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </button>

                        {notifOpen && (
                            <div
                                ref={notifPanelRef}
                                role="dialog"
                                aria-label="Notifications"
                                className="
                                    rounded-3xl overflow-hidden
                                    fade-slide-in absolute top-full mt-2
                                    right-0
                                    w-[calc(100vw-2rem)] sm:w-96
                                    bg-white border border-black/50 shadow-2xl z-2000
                                    flex flex-col
                                    max-h-[calc(100vh-6rem)]
                                    sm:max-h-128
                                "
                            >
                                <div className="shrink-0 px-4 sm:px-5 pt-4 pb-3 border-b border-black/50">
                                    <div className="flex items-center justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <h3 className="text-xl font-semibold text-black truncate">
                                                Notifications
                                            </h3>
                                            {unreadCount > 0 && (
                                                <span className="shrink-0 inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-sm font-semibold uppercase tracking-wider bg-[#0021b2] text-white rounded-full">
                                                    {unreadCount}
                                                </span>
                                            )}
                                        </div>
                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleMarkAll}
                                                className="shrink-0 inline-flex items-center gap-1.5 text-md font-semibold text-black hover:text-[#0021b2] transition-colors duration-300"
                                            >
                                                <FaCheck className="w-3 h-3" />
                                                Mark all
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1 p-0.5 bg-white border border-black/50">
                                        <button
                                            type="button"
                                            onClick={() => setNotifFilter('all')}
                                            className={`flex-1 text-md font-semibold py-1.5 transition-colors ${
                                                notifFilter === 'all'
                                                    ? 'bg-white text-black'
                                                    : 'text-black'
                                            }`}
                                        >
                                            All
                                            <span className="ml-1 text-black">
                                                ({notifications.length})
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNotifFilter('unread')}
                                            className={`flex-1 text-md font-semibold py-1.5 transition-colors ${
                                                notifFilter === 'unread'
                                                    ? 'bg-white/10 text-black'
                                                    : 'text-black'
                                            }`}
                                        >
                                            Unread
                                            <span className="ml-1 text-black">
                                                ({unreadCount})
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-white/5">
                                    {visibleNotifs.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                            <div className="w-12 h-12 rounded-full bg-[#0021b2] flex items-center justify-center mb-3">
                                                <GrNotification className="w-5 h-5 text-white" />
                                            </div>
                                            <p className="text-md font-medium text-black">
                                                {notifFilter === 'unread'
                                                    ? 'All caught up'
                                                    : 'No notifications yet'}
                                            </p>
                                            <p className="text-md text-black mt-1 leading-relaxed">
                                                {notifFilter === 'unread'
                                                    ? 'You have no unread notifications.'
                                                    : 'Updates about your requests will appear here.'}
                                            </p>
                                        </div>
                                    ) : (
                                        visibleNotifs.map((n) => {
                                            const meta =
                                                NOTIF_TYPE_META[n.type] ??
                                                NOTIF_TYPE_META.info;
                                            const { Icon, color, ring } = meta;
                                            return (
                                                <button
                                                    key={n.id}
                                                    type="button"
                                                    onClick={() => handleNotifClick(n)}
                                                    className={`w-full text-left px-4 sm:px-5 py-3.5 flex items-start gap-3 transition-colors ${
                                                        n.read
                                                            ? 'hover:bg-white/5'
                                                            : 'bg-[#173ef0]/5 hover:bg-[#173ef0]/10'
                                                    }`}
                                                >
                                                    <div className={`shrink-0 mt-0.5 w-8 h-8 flex items-center justify-center ${ring}`}>
                                                        <Icon className={`w-4 h-4 ${color}`} />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-3">
                                                            <p className={`text-md leading-snug ${n.read ? 'font-normal text-black' : 'font-semibold text-black'}`}>
                                                                {n.title}
                                                            </p>
                                                            {!n.read && (
                                                                <span className="shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0021b2]" />
                                                            )}
                                                        </div>
                                                        {n.body && (
                                                            <p className="text-md text-black mt-1 leading-snug line-clamp-2">
                                                                {n.body}
                                                            </p>
                                                        )}
                                                        <p className="text-md font-semibold text-[#0021b2] mt-1.5">
                                                            {timeAgo(n.createdAt)}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>

                                {notifications.length > 0 && (
                                    <div className="shrink-0 border-t border-black/50 px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2 bg-white">
                                        <p className="text-md text-black truncate">
                                            {unreadCount > 0
                                                ? `${unreadCount} unread`
                                                : 'All read'}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={goToNotificationsTab}
                                            className="shrink-0 text-md font-semibold text-[#0021b2] hover:text-black transition-colors"
                                        >
                                            View all
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div ref={menuRef} className="static">
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen((v) => !v);
                                setNotifOpen(false);
                            }}
                            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#0021b2] text-white font-semibold hover:bg-[#011672] transition-colors overflow-hidden duration-300 "
                            aria-label="Account menu"
                            aria-expanded={menuOpen}
                            aria-haspopup="menu"
                        >
                            {user?.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt=""
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-xs">
                                    {initials(user?.fullName || user?.username)}
                                </span>
                            )}
                        </button>

                        {menuOpen && (
                            <div
                                role="menu"
                                aria-label="Account menu"
                                className="
                                    rounded-3xl overflow-hidden
                                    fade-slide-in absolute top-full mt-2
                                    right-0
                                    w-[calc(100vw-2rem)] sm:w-80
                                    bg-white border border-black/50 shadow-2xl z-2000
                                    flex flex-col
                                "
                            >
                                <div className="px-4 py-4 border-b border-black/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-13 h-13 shrink-0 rounded-full bg-[#0021b2] text-white font-semibold flex items-center justify-center overflow-hidden">
                                            {user?.avatar ? (
                                                <img
                                                    src={user.avatar}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-md">
                                                    {initials(user?.fullName || user?.username)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="itext text-lg font-semibold text-black truncate">
                                                {user?.fullName || user?.username}
                                            </p>
                                            <p className="text-sm font-semibold text-black truncate mt-0.5">
                                                {user?.email || `@${user?.username}`}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                                        <span className="inline-flex items-center text-sm font-semibold bg-[#0021b2] rounded px-2 py-0.5 text-white">
                                            {user?.roles?.[0]?.replace(/_/g, ' ') || 'User'}
                                        </span>
                                        {user?.roles?.length > 1 && (
                                            <span className="text-[10px] text-black">
                                                +{user.roles.length - 1} more
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex border-b border-black/50">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('profile')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-md font-semibold transition-colors border-b-2 ${
                                            activeTab === 'profile'
                                                ? 'text-[#0021b2] border-[#0021b2]'
                                                : 'text-black border-transparent'
                                        }`}
                                    >
                                        <FaUserCircle className="w-4 h-4" />
                                        Profile
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('settings')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-md font-semibold transition-colors border-b-2 ${
                                            activeTab === 'settings'
                                                ? 'text-[#0021b2] border-[#0021b2]'
                                                : 'text-black border-transparent'
                                        }`}
                                    >
                                        <GrServices className="w-4 h-4" />
                                        Settings
                                    </button>
                                </div>

                                {activeTab === 'profile' && (
                                    <div className="py-1.5 text-black">
                                        <MenuItem
                                            icon={<FaUserCircle className="w-4 h-4 text-black" />}
                                            label="View Profile"
                                            onClick={() => goToProfileTab('details')}
                                        />
                                        <MenuItem
                                            icon={<GrNotification className="w-4 h-4 text-black" />}
                                            label="Notifications"
                                            badge={unreadCount > 0 ? unreadCount : null}
                                            onClick={goToNotificationsTab}
                                        />
                                        <MenuItem
                                            icon={<GrTransaction className="w-4 h-4 text-black" />}
                                            label="Login History"
                                            onClick={() => goToProfileTab('history')}
                                        />
                                    </div>
                                )}

                                {activeTab === 'settings' && (
                                    <div className="py-1.5 text-black">
                                        <MenuItem
                                            icon={<FaUserCog className="w-4 h-4 text-black" />}
                                            label="Account Settings"
                                            onClick={() => goToProfileTab('details')}
                                        />
                                        <MenuItem
                                            icon={<GrTransaction className="w-4 h-4 text-black" />}
                                            label="Login History"
                                            onClick={() => goToProfileTab('history')}
                                        />
                                    </div>
                                )}

                                <div className="border-t border-black/50 py-1.5">
                                    <MenuItem
                                        icon={<GrLogout className="w-4 h-4" />}
                                        label="Log Out"
                                        onClick={handleLogout}
                                        danger
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="h-16 lg:hidden" aria-hidden="true" />

            <CommandPalette
                open={paletteOpen}
                onClose={() => setPaletteOpen(false)}
            />

            {loggingOut &&
                createPortal(
                    <div className="fixed inset-0 z-9999 bg-[#1a1a1a] flex items-center justify-center">
                        <Loader />
                    </div>,
                    document.body
                )}
        </>
    );
};

const MenuItem = ({ icon, label, onClick, danger = false, badge = null }) => (
    <button
        type="button"
        role="menuitem"
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-2.5 text-md font-semibold text-left transition-colors ${
            danger
                ? 'text-[#9c0303] hover:bg-[#9c0303]/20 transition-all duration-300'
                : 'text-black hover:bg-black/20 transition-all duration-300'
        }`}
    >
        <span className="shrink-0 w-4 h-4 flex items-center justify-center">
            {icon}
        </span>
        <span className="truncate flex-1">{label}</span>
        {badge != null && (
            <span className="shrink-0 min-w-5 h-5 px-1.5 flex items-center justify-center text-[10px] font-semibold bg-[#173ef0] text-white rounded-full">
                {badge > 9 ? '9+' : badge}
            </span>
        )}
    </button>
);

export default PageToolbar;