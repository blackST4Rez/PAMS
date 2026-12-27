import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    FaCheck,
    FaTimes,
    FaSearch,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import Pagination from '../Common/Pagination';
import { useAuth } from '../Context/AuthContext';

const ROLE_OPTIONS = [
    { code: 'SYS_ADMIN', label: 'System Admin' },
    { code: 'ASSET_MANAGER', label: 'Asset Manager' },
    { code: 'FINANCE_OFFICER', label: 'Finance Officer' },
    { code: 'FIELD_OFFICER', label: 'Field Officer' },
    { code: 'AUDITOR', label: 'Auditor' },
    { code: 'PUBLIC_USER', label: 'Public User' },
];

const roleLabel = (code) =>
    ROLE_OPTIONS.find((r) => r.code === code)?.label ?? code;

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

const PendingRegistrationsTable = () => {
    const { pendingRegistrations, approveRegistration, rejectRegistration } = useAuth();

    const [roleSelections, setRoleSelections] = useState({});
    const [confirmAction, setConfirmAction] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const setRole = (username, role) =>
        setRoleSelections((prev) => ({ ...prev, [username]: role }));

    const askApprove = (user) => setConfirmAction({ type: 'approve', user });
    const askReject = (user) => setConfirmAction({ type: 'reject', user });

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return pendingRegistrations;

        return pendingRegistrations.filter((p) => {
            const haystack = [p.fullName, p.username, p.email, p.ward]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(q);
        });
    }, [pendingRegistrations, search]);

    const pageSize =
        typeof window !== 'undefined' && window.innerWidth < 640
            ? MOBILE_PAGE_SIZE
            : DESKTOP_PAGE_SIZE;

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = filtered.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const onSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const runAction = () => {
        if (!confirmAction) return;
        const { type, user } = confirmAction;
        const username = user.username;

        try {
            if (type === 'approve') {
                const role = roleSelections[username] ?? 'PUBLIC_USER';
                approveRegistration(username, role);
                toast.success(`Approved @${username} as ${roleLabel(role)}`);
            } else {
                rejectRegistration(username);
                toast.success(`Registration for @${username} rejected`);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setConfirmAction(null);
        }
    };

    if (pendingRegistrations.length === 0) {
        return (
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-black mb-4">
                    Pending Registrations
                </h2>
                <div className="border-l-[6px] border-l-[#0021b2] bg-white py-8 px-4 flex items-center justify-center">
                    <p className="text-black text-base text-center">
                        No pending registrations.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mb-6">
            <h2 className="text-xl font-semibold text-black mb-4 flex items-center gap-2 flex-wrap">
                Pending Registrations
                <span className="inline-flex items-center justify-center w-7 h-7 text-xs font-semibold bg-yellow-500 rounded-full text-black">
                    {filtered.length}
                </span>
            </h2>

            <div className="relative mb-4">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black pointer-events-none" />
                <input
                    type="text"
                    value={search}
                    onChange={onSearchChange}
                    placeholder="Search by name, username, or email…"
                    className="w-full pl-10 pr-3 py-3 bg-white border border-black text-black placeholder-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition"
                />
            </div>

            {filtered.length === 0 ? (
                <div className="border-l-[6px] border-l-[#0021b2] bg-white py-8 px-4 flex items-center justify-center">
                    <p className="text-black text-base text-center">
                        No pending registrations match your search.
                    </p>
                </div>
            ) : (
                <>
                    <div className="sm:hidden space-y-3">
                        {paged.map((p) => (
                            <div
                                key={p.id}
                                className="bg-white border border-black p-4 space-y-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-12 h-12 rounded-full ${avatarColorFor(p.username)} flex items-center justify-center text-black text-lg font-bold shrink-0`}
                                    >
                                        {(p.fullName || p.username).charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-base font-semibold text-black wrap-break-word">{p.fullName}</p>
                                        <p className="text-sm text-black wrap-break-word">@{p.username}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                    <div className="col-span-2">
                                        <p className="text-xs uppercase tracking-wider text-black mb-0.5">Email</p>
                                        <p className="text-sm text-black break-all">{p.email}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-xs uppercase tracking-wider text-black mb-0.5">Contact</p>
                                        <p className="text-sm text-black break-all">{p.phone || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase tracking-wider text-black mb-0.5">Ward</p>
                                        <p className="text-sm text-black">{p.ward || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase tracking-wider text-black mb-0.5">Requested</p>
                                        <p className="text-sm text-black/60">
                                            {p.requestedAt
                                                ? new Date(p.requestedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                                                : '—'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs uppercase tracking-wider text-black mb-1">Assign Role</p>
                                    <select
                                        value={roleSelections[p.username] ?? 'PUBLIC_USER'}
                                        onChange={(e) => setRole(p.username, e.target.value)}
                                        className="w-full text-sm font-medium px-3 py-2.5 bg-white border border-black text-black cursor-pointer"
                                    >
                                        {ROLE_OPTIONS.map((opt) => (
                                            <option key={opt.code} value={opt.code} className="bg-white text-black">
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="pt-3 border-t border-black/20 flex justify-end gap-2">
                                    <button
                                        onClick={() => askApprove(p)}
                                        className="w-28 text-sm font-medium px-3.5 py-2.5 text-green-700 bg-green-500/10 hover:bg-green-500/20 transition-colors inline-flex items-center justify-center gap-1.5"
                                    >
                                        <FaCheck className="w-4 h-4" />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => askReject(p)}
                                        className="w-28 text-sm font-medium px-3.5 py-2.5 text-red-700 bg-red-500/10 hover:bg-red-500/20 transition-colors inline-flex items-center justify-center gap-1.5"
                                    >
                                        <FaTimes className="w-4 h-4" />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full min-w-225 border-collapse">
                            <thead>
                                <tr>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Applicant</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Username</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Email</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Contact</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Ward</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Assign Role</th>
                                    <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.map((p) => (
                                    <tr key={p.id} className="border-b border-black/30">
                                        <td className="py-3 px-4 align-middle">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-10 h-10 ${avatarColorFor(p.username)} flex items-center justify-center text-black text-base font-bold shrink-0`}
                                                >
                                                    {(p.fullName || p.username).charAt(0).toUpperCase()}
                                                </div>
                                                <p className="text-base font-medium text-black wrap-break-word">{p.fullName}</p>
                                            </div>
                                        </td>

                                        <td className="py-3 px-4 align-middle">
                                            <p className="text-base text-black wrap-break-word">@{p.username}</p>
                                        </td>

                                        <td className="py-3 px-4 align-middle">
                                            <p className="text-base text-black break-all">{p.email}</p>
                                        </td>

                                        <td className="py-3 px-4 align-middle">
                                            <p className="text-base text-black break-all">{p.phone || '—'}</p>
                                        </td>

                                        <td className="py-3 px-4 align-middle">
                                            <span className="text-base font-medium text-black">
                                                {p.ward || '—'}
                                            </span>
                                        </td>

                                        <td className="py-3 px-4 align-middle">
                                            <select
                                                value={roleSelections[p.username] ?? 'PUBLIC_USER'}
                                                onChange={(e) => setRole(p.username, e.target.value)}
                                                className="text-sm font-medium px-3 py-2 bg-white border border-black text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0021b2]"
                                            >
                                                {ROLE_OPTIONS.map((opt) => (
                                                    <option key={opt.code} value={opt.code} className="bg-white text-black">
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>

                                        <td className="py-3 px-4 align-middle text-left">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => askApprove(p)}
                                                    className="w-28 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 text-white bg-[#017d01] hover:bg-[#076807] transition-all duration-150 ease-in-out"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => askReject(p)}
                                                    className="w-28 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2 text-white bg-[#8e0303] hover:bg-[#740b0b] transition-all duration-150 ease-in-out"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination page={safePage} totalPages={totalPages} onPage={setPage} />
                </>
            )}

            {confirmAction && (
                <ConfirmDialog
                    action={confirmAction}
                    selectedRole={
                        roleSelections[confirmAction.user.username] ?? 'PUBLIC_USER'
                    }
                    onCancel={() => setConfirmAction(null)}
                    onConfirm={runAction}
                />
            )}
        </div>
    );
};

/* ==================================================================
   Confirm dialog
   ================================================================== */

const ConfirmDialog = ({ action, selectedRole, onCancel, onConfirm }) => {
    const { type, user } = action;
    const isApprove = type === 'approve';

    const config = isApprove
        ? {
            eyebrow: 'Approve Registration',
            title: user.fullName || user.username,
            subtitle:
                'The applicant will be granted access to the system with the role you selected.',
            confirmLabel: 'Yes, approve',
            confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
            accentBar: 'bg-green-500',
            iconBorder: 'border-green-500/30 text-green-600',
            icon: <FaCheck className="w-5 h-5" />,
        }
        : {
            eyebrow: 'Reject Registration',
            title: user.fullName || user.username,
            subtitle:
                'The registration will be discarded. The applicant will not be able to sign in.',
            confirmLabel: 'Yes, reject',
            confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
            accentBar: 'bg-red-500',
            iconBorder: 'border-red-500/30 text-red-600',
            icon: <FaTimes className="w-5 h-5" />,
        };

    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="bg-white border border-black w-full max-w-md shadow-2xl rounded-4xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`h-0.5 w-full ${config.accentBar}`} />

                <div className="px-6 sm:px-8 pt-8 pb-6">
                    <div className="flex justify-center mb-5">
                        <div
                            className={`w-12 h-12 flex items-center justify-center border ${config.iconBorder}`}
                        >
                            {config.icon}
                        </div>
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-sm font-mono uppercase tracking-normal text-black mb-2">
                            {config.eyebrow}
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug tracking-tight">
                            {config.title}
                        </h2>
                        <p className="text-base text-black mt-3 leading-relaxed max-w-xs mx-auto">
                            {config.subtitle}
                        </p>
                    </div>

                    <div className="border border-black/20 bg-white divide-y divide-black/10">
                        <MetadataRow label="Username" value={`@${user.username}`} />
                        <MetadataRow label="Email" value={user.email || '—'} />
                        <MetadataRow label="Ward" value={user.ward || '—'} />
                        {isApprove && (
                            <MetadataRow
                                label="Assign role"
                                value={roleLabel(selectedRole)}
                            />
                        )}
                    </div>
                </div>

                <div className="border-t border-black/20 px-6 sm:px-8 py-4 flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-5 py-2.5 text-base font-medium text-black border border-black hover:bg-black/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`flex-1 px-5 py-2.5 text-base font-medium transition-colors ${config.confirmClass}`}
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
    <div className="flex items-center justify-between gap-4 px-4 py-3">
        <span className="text-sm font-mono uppercase tracking-normal text-black">
            {label}
        </span>
        <span className="text-base text-black font-medium truncate">
            {value}
        </span>
    </div>
);

export default PendingRegistrationsTable;