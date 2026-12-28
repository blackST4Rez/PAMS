import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import {
    FaTrash,
    FaSearch,
    FaTimes,
    FaBan,
    FaPlay,
} from 'react-icons/fa';
import Pagination from '../Common/Pagination';
import { useAuth } from '../Context/AuthContext';

const ROLE_SCHEMA = {
    SYS_ADMIN: { label: 'System Admin', color: 'text-purple-700' },
    ASSET_MANAGER: { label: 'Asset Manager', color: 'text-blue-700' },
    FINANCE_OFFICER: { label: 'Finance Officer', color: 'text-green-700' },
    FIELD_OFFICER: { label: 'Field Officer', color: 'text-yellow-700' },
    AUDITOR: { label: 'Auditor', color: 'text-orange-700' },
    PUBLIC_USER: { label: 'Public User', color: 'text-gray-700' },
};

const ROLE_OPTIONS = Object.entries(ROLE_SCHEMA).map(([code, meta]) => ({
    code,
    label: meta.label,
}));

const STATUS_SCHEMA = {
    Active: { color: 'text-green-700', dot: 'bg-green-600' },
    Inactive: { color: 'text-red-700', dot: 'bg-red-600' },
};

const AVATAR_COLORS = [
    'bg-yellow-500/20',
    'bg-blue-500/20',
    'bg-green-500/20',
    'bg-purple-500/20',
    'bg-pink-500/20',
    'bg-indigo-500/20',
    'bg-orange-500/20',
    'bg-teal-500/20',
];

const avatarColorFor = (username = '') => {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
        hash = (hash * 31 + username.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const MOBILE_PAGE_SIZE = 3;
const DESKTOP_PAGE_SIZE = 8;

const UsersTable = () => {
    const { allUsers, updateUserRole, updateUserStatus, deleteUser } = useAuth();
    const users = allUsers();

    const [confirmAction, setConfirmAction] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;

        return users.filter((u) => {
            const haystack = [u.fullName, u.username, u.email]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(q);
        });
    }, [users, search]);

    const pageSize =
        typeof window !== 'undefined' && window.innerWidth < 640
            ? MOBILE_PAGE_SIZE
            : DESKTOP_PAGE_SIZE;

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedUsers = filteredUsers.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const clearSearch = () => {
        setSearch('');
        setPage(1);
    };

    const handleRoleChange = (username, newRole) => {
        updateUserRole(username, newRole);
        toast.success(`Role updated for @${username}`);
    };

    const askToggleStatus = (user) => {
        setConfirmAction({
            type: user.status === 'Active' ? 'deactivate' : 'activate',
            user,
        });
    };

    const askDelete = (user) => {
        setConfirmAction({ type: 'delete', user });
    };

    const runAction = () => {
        if (!confirmAction) return;
        const { type, user } = confirmAction;

        try {
            if (type === 'deactivate' || type === 'activate') {
                updateUserStatus(
                    user.username,
                    type === 'deactivate' ? 'Inactive' : 'Active'
                );
                toast.success(
                    type === 'deactivate'
                        ? `Deactivated @${user.username}`
                        : `Activated @${user.username}`
                );
            } else if (type === 'delete') {
                deleteUser(user.username);
                toast.success(`Deleted @${user.username}`);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setConfirmAction(null);
        }
    };

    const hasUsers = users.length > 0;

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-black flex items-center gap-2">
                    Active Users
                    {hasUsers && (
                        <span className="inline-flex items-center justify-center w-7 h-7 text-xs font-semibold bg-emerald-500 text-white rounded-full">
                            {filteredUsers.length}
                        </span>
                    )}
                </h2>
            </div>

            {hasUsers && (
                <div className="relative mb-4">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black pointer-events-none" />
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Search by name, username, or email…"
                        className="w-full pl-10 pr-10 py-3 bg-white border border-black text-black placeholder-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition"
                    />
                    {search && (
                        <button
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-black/70 transition-colors"
                            aria-label="Clear search"
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {filteredUsers.length === 0 ? (
                <div className="border-l-[6px] border-l-[#0021b2] bg-white py-8 px-4 flex items-center justify-center">
                    <p className="text-black text-base text-center">
                        {search ? 'No users match your search.' : 'No users yet.'}
                    </p>
                </div>
            ) : (
                <>
                    {/* Mobile cards */}
                    <div className="sm:hidden space-y-3">
                        {pagedUsers.map((u) => {
                            const roleCode = u.roles?.[0] ?? 'PUBLIC_USER';
                            const roleMeta = ROLE_SCHEMA[roleCode] ?? ROLE_SCHEMA.PUBLIC_USER;
                            const statusMeta = STATUS_SCHEMA[u.status] ?? STATUS_SCHEMA.Active;

                            return (
                                <div
                                    key={u.username}
                                    className="bg-[#e2e2e2] border-l-5 border-[#0021db] p-4 space-y-3"
                                >
                                    {/* Identity header */}
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {u.avatar ? (
                                                <img
                                                    src={u.avatar}
                                                    alt=""
                                                    className="w-11 h-11 rounded-full object-cover shrink-0"
                                                />
                                            ) : (
                                                <div
                                                    className={`w-11 h-11 rounded-full ${avatarColorFor(u.username)} flex items-center justify-center text-black text-base font-bold shrink-0`}
                                                >
                                                    {(u.fullName || u.username).charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-base font-semibold text-black leading-snug truncate">
                                                    {u.fullName}
                                                </p>
                                                <p className="text-sm text-black truncate">
                                                    @{u.username}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 text-sm font-medium shrink-0 ${statusMeta.color}`}>
                                            {u.status}
                                        </span>
                                    </div>

                                    {/* Divider */}
                                    <div className="border-t border-black/20" />

                                    {/* Inline label–value rows */}
                                    <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-4">
                                            <span className="text-sm text-black shrink-0">
                                                Email
                                            </span>
                                            <span className="text-sm text-black break-all text-right font-medium">
                                                {u.email}
                                            </span>
                                        </div>

                                        <div className="flex items-start justify-between gap-4">
                                            <span className="text-sm text-black shrink-0">
                                                Contact
                                            </span>
                                            <span className="text-sm text-black text-right font-medium">
                                                {u.phone || '—'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-sm text-black shrink-0">
                                                Role
                                            </span>
                                            <select
                                                value={roleCode}
                                                onChange={(e) => handleRoleChange(u.username, e.target.value)}
                                                className={`text-sm font-medium px-3 py-2 bg-white border border-black cursor-pointer min-w-0 flex-1 max-w-52 ${roleMeta.color}`}
                                            >
                                                {ROLE_OPTIONS.map((opt) => (
                                                    <option key={opt.code} value={opt.code} className="bg-white text-black">
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Footer actions */}
                                    <div className="pt-3 border-t border-black/20 flex items-center justify-between gap-2">
                                        <button
                                            onClick={() => askToggleStatus(u)}
                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-black bg-white border border-black px-3 py-2 hover:bg-black/5 transition-colors"
                                        >
                                            {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => askDelete(u)}
                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-white bg-[#8e0303] hover:bg-[#740b0b] px-3 py-2 transition-all duration-150 ease-in-out"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full min-w-225 border-collapse">
                            <thead>
                                <tr>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">User</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Username</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Email</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Contact</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Role</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Status</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedUsers.map((u) => {
                                    const roleCode = u.roles?.[0] ?? 'PUBLIC_USER';
                                    const roleMeta = ROLE_SCHEMA[roleCode] ?? ROLE_SCHEMA.PUBLIC_USER;
                                    const statusMeta = STATUS_SCHEMA[u.status] ?? STATUS_SCHEMA.Active;

                                    return (
                                        <tr key={u.username} className="border-b border-black/30">
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-3">
                                                    {u.avatar ? (
                                                        <img
                                                            src={u.avatar}
                                                            alt=""
                                                            className="w-10 h-10 object-cover shrink-0"
                                                        />
                                                    ) : (
                                                        <div
                                                            className={`w-10 h-10 ${avatarColorFor(u.username)} flex items-center justify-center text-black text-base font-bold shrink-0`}
                                                        >
                                                            {(u.fullName || u.username).charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <p className="text-base font-medium text-black wrap-break-word">
                                                        {u.fullName}
                                                    </p>
                                                </div>
                                            </td>

                                            <td className="py-3 px-4 align-middle">
                                                <p className="text-base text-black wrap-break-word">
                                                    @{u.username}
                                                </p>
                                            </td>

                                            <td className="py-3 px-4 align-middle">
                                                <p className="text-base text-black break-all">
                                                    {u.email}
                                                </p>
                                            </td>

                                            <td className="py-3 px-4 align-middle">
                                                <p className="text-base text-black break-all">
                                                    {u.phone || '—'}
                                                </p>
                                            </td>

                                            <td className="py-3 px-4 align-middle">
                                                <select
                                                    value={roleCode}
                                                    onChange={(e) => handleRoleChange(u.username, e.target.value)}
                                                    className={`text-sm font-medium px-3 py-2 bg-white border border-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0021b2] ${roleMeta.color}`}
                                                >
                                                    {ROLE_OPTIONS.map((opt) => (
                                                        <option key={opt.code} value={opt.code} className="bg-white text-black">
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td className="py-3 px-4 align-middle">
                                                <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${statusMeta.color}`}>
                                                    {u.status}
                                                </span>
                                            </td>

                                            <td className="py-3 px-4 align-middle text-left">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => askToggleStatus(u)}
                                                        className="w-28 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 text-black bg-white border border-black hover:bg-black/5 transition-colors"
                                                    >
                                                        {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button
                                                        onClick={() => askDelete(u)}
                                                        className="w-28 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 text-white bg-[#8e0303] hover:bg-[#740b0b] transition-all duration-150 ease-in-out"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <Pagination page={safePage} totalPages={totalPages} onPage={setPage} />
                </>
            )}

            {confirmAction && (
                <ConfirmDialog
                    action={confirmAction}
                    onCancel={() => setConfirmAction(null)}
                    onConfirm={runAction}
                />
            )}
        </div>
    );
};

{/* Confirm dialog */}

const ConfirmDialog = ({ action, onCancel, onConfirm }) => {
    const { type, user } = action;

    const config = {
        deactivate: {
            eyebrow: 'Deactivate User',
            title: user.fullName || user.username,
            subtitle: 'The user will not be able to sign in until the account is reactivated.',
            confirmLabel: 'Yes, deactivate',
            confirmClass: 'bg-yellow-600 hover:bg-yellow-700 text-white',
            accentBar: 'bg-yellow-500',
            icon: <FaBan className="w-10 h-10 text-yellow-600" />,
        },
        activate: {
            eyebrow: 'Activate User',
            title: user.fullName || user.username,
            subtitle: 'The user will regain access to the system immediately.',
            confirmLabel: 'Yes, activate',
            confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
            accentBar: 'bg-green-500',
            icon: <FaPlay className="w-10 h-10 text-green-600" />,
        },
        delete: {
            eyebrow: 'Delete User',
            title: user.fullName || user.username,
            subtitle: 'This permanently removes the user. It cannot be undone.',
            confirmLabel: 'Yes, delete',
            confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
            accentBar: 'bg-red-500',
            icon: <FaTrash className="w-10 h-10 text-red-600" />,
        },
    }[type];

    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="bg-white border border-black/50 w-full max-w-md shadow-2xl rounded-4xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`h-0.5 w-full ${config.accentBar}`} />

                <div className="px-4 sm:px-8 pt-8 pb-6">
                    <div className="flex justify-center mb-5">
                        {config.icon}
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-sm font-mono uppercase tracking-normal text-black mb-2">
                            {config.eyebrow}
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug tracking-tight wrap-break-words">
                            {config.title}
                        </h2>
                        <p className="text-base text-black mt-3 leading-relaxed max-w-xs mx-auto">
                            {config.subtitle}
                        </p>
                    </div>

                    <div className="border border-black/50 bg-white divide-y divide-black/50">
                        <MetadataRow label="Username" value={`@${user.username}`} />
                        <MetadataRow label="Email" value={user.email || '—'} />
                        <MetadataRow
                            label="Role"
                            value={
                                ROLE_SCHEMA[user.roles?.[0]]?.label ??
                                user.roles?.[0] ??
                                '—'
                            }
                        />
                    </div>
                </div>

                <div className="border-t border-black/50 px-4 sm:px-8 py-4 flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-3 sm:px-5 py-2.5 text-base font-medium text-black border border-black hover:bg-black/5 transition-colors whitespace-nowrap"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`flex-1 px-3 sm:px-5 py-2.5 text-base font-medium transition-colors whitespace-nowrap ${config.confirmClass}`}
                    >
                        {config.confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const MetadataRow = ({ label, value }) => (
    <div className="flex items-start justify-between gap-3 px-3 sm:px-4 py-3">
        <span className="text-sm font-mono uppercase tracking-normal text-black shrink-0">
            {label}
        </span>
        <span className="text-sm sm:text-base text-black font-medium text-right break-all">
            {value}
        </span>
    </div>
);

export default UsersTable;