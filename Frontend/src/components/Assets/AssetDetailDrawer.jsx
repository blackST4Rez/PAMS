import { useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { FaEdit, FaCheckCircle } from 'react-icons/fa';
import { IoCloseCircleSharp } from 'react-icons/io5';
import { useAuth } from '../Context/AuthContext';
import { useAssets } from '../Context/AssetsContext';
import { useCategories } from '../Context/CategoriesContext';
import { formatNPR } from '../Utils/formatCurrency';
import {
    MOCK_WARDS,
    DEPRECIATION_METHODS,
} from '../mock/mockAssets';

const fmtDate = (iso) => {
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

const lifecycleLabel = (type) =>
    ({
        CREATED: 'Created',
        UPDATED: 'Updated',
        APPROVED: 'Approved',
        REJECTED: 'Rejected',
        DELETED: 'Deleted',
    }[type] ?? type);

const lifecycleDot = (type) =>
    ({
        CREATED: 'bg-blue-700',
        UPDATED: 'bg-amber-700',
        APPROVED: 'bg-emerald-700',
        REJECTED: 'bg-rose-700',
        DELETED: 'bg-rose-700',
    }[type] ?? 'bg-slate-500');

const AssetDetailDrawer = ({ assetId, onClose }) => {
    const { user, hasPermission } = useAuth();
    const {
        getAsset,
        updateAsset,
        softDeleteAsset,
        approveAsset,
        rejectAsset,
    } = useAssets();
    const { getCategoryById, allCategories } = useCategories();

    const asset = getAsset(assetId);

    const [mode, setMode] = useState('view'); // 'view' | 'edit'
    const [editForm, setEditForm] = useState(() =>
        asset
            ? {
                title: asset.title,
                description: asset.description,
                categoryId: asset.categoryId,
                wardId: asset.wardId,
                acquisitionDate: asset.acquisitionDate,
                acquisitionCost: asset.acquisitionCost,
                depreciationMethod: asset.depreciationMethod,
                usefulLifeYears: asset.usefulLifeYears ?? '',
            }
            : {}
    );
    const [busy, setBusy] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);

    if (!asset) return null;

    const canEdit = hasPermission('asset.edit');
    const canDelete = hasPermission('asset.delete');
    const canApprove = hasPermission('asset.approve');
    const isPending = asset.status === 'AWAITING_REVIEW';
    const isDeleted = Boolean(asset.deletedAt);

    const onChange = (e) =>
        setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSaveEdit = () => {
        if (!editForm.title.trim()) {
            toast.error('Title is required');
            return;
        }
        const cost = Number(editForm.acquisitionCost);
        if (!Number.isFinite(cost) || cost <= 0) {
            toast.error('Acquisition cost must be a positive number');
            return;
        }

        setBusy(true);
        try {
            updateAsset(asset.id, {
                title: editForm.title.trim(),
                description: editForm.description.trim(),
                categoryId: editForm.categoryId,
                wardId: editForm.wardId,
                acquisitionDate: editForm.acquisitionDate,
                acquisitionCost: cost,
                depreciationMethod: editForm.depreciationMethod,
                usefulLifeYears: editForm.usefulLifeYears
                    ? Number(editForm.usefulLifeYears)
                    : null,
                updatedBy: user?.username ?? 'unknown',
            });
            toast.success('Asset updated');
            setMode('view');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusy(false);
        }
    };

    const runConfirmedAction = () => {
        if (!confirmAction) return;
        const { type, reason } = confirmAction;
        setBusy(true);
        try {
            if (type === 'delete') {
                softDeleteAsset(asset.id, user?.username ?? 'unknown');
                toast.success('Asset soft-deleted');
                setConfirmAction(null);
                onClose();
            } else if (type === 'reject') {
                rejectAsset(asset.id, reason, user?.username ?? 'unknown');
                toast.success('Asset rejected');
                setConfirmAction(null);
            } else if (type === 'approve') {
                approveAsset(asset.id, user?.username ?? 'unknown');
                toast.success('Asset approved');
                setConfirmAction(null);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusy(false);
        }
    };

    const cat = getCategoryById(asset.categoryId);
    const ward = MOCK_WARDS.find((w) => w.id === asset.wardId);
    const depr = DEPRECIATION_METHODS.find(
        (m) => m.code === asset.depreciationMethod
    );

    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="bg-white border border-black/50 w-full max-w-2xl overflow-hidden rounded-4xl shadow-2xl"
                style={{
                    maxHeight: '90vh',
                    display: 'grid',
                    gridTemplateRows: 'auto 1fr auto',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* ============ Header ============ */}
                <div className="px-6 sm:px-8 py-4 border-b border-black/50 flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-black leading-none">
                            {asset.assetCode}
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug mt-1 wrap-break-words">
                            {asset.title}
                        </h2>
                        <div className="flex items-center gap-2 flex-wrap mt-2">
                            <span className="inline-flex items-center text-sm font-semibold text-black">
                                {asset.statusMeta.label}
                            </span>
                            {isDeleted && (
                                <span className="inline-flex items-center px-2.5 py-0.5 bg-white border border-black/20 text-sm font-medium text-[#8e0303]">
                                    Soft-deleted
                                </span>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="shrink-0 text-[#ba0000] transition-all duration-300 hover:rotate-90 ease-in-out"
                        aria-label="Close"
                    >
                        <IoCloseCircleSharp className="w-8 h-8" />
                    </button>
                </div>

                {/* ============ Body (scrollable) ============ */}
                <div className="overflow-y-auto hide-scrollbar">
                    <div className="px-6 sm:px-8 py-6">
                        {mode === 'view' && (
                            <>
                                {asset.description && (
                                    <>
                                        <section>
                                            <SectionHeading>Description</SectionHeading>
                                            <p className="text-base text-black leading-relaxed">
                                                {asset.description}
                                            </p>
                                        </section>
                                        <div className="h-px bg-black/15 my-8" />
                                    </>
                                )}

                                <section>
                                    <SectionHeading>Details</SectionHeading>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                                        <DetailItem label="Category" value={cat?.name ?? '—'} />
                                        <DetailItem label="Ward" value={ward?.name ?? '—'} />
                                        <DetailItem label="Acquisition Date" value={asset.acquisitionDate ?? '—'} />
                                        <DetailItem label="Acquisition Cost" value={formatNPR(asset.acquisitionCost)} />
                                        <DetailItem label="Current Book Value" value={formatNPR(asset.currentBookValue)} />
                                        <DetailItem label="Depreciation Method" value={depr?.label ?? asset.depreciationMethod} />
                                        <DetailItem label="Useful Life" value={asset.usefulLifeYears ? `${asset.usefulLifeYears} years` : '—'} />
                                        <DetailItem label="Created By" value={asset.createdBy ?? '—'} />
                                    </div>
                                </section>

                                <div className="h-px bg-black/15 my-8" />

                                <section>
                                    <SectionHeading>Lifecycle</SectionHeading>
                                    {asset.lifecycle.length === 0 ? (
                                        <p className="text-base text-black/60 italic">
                                            No lifecycle events recorded yet.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {asset.lifecycle.map((h) => (
                                                <div key={h.id} className="flex items-start gap-3">
                                                    <div className="shrink-0 mt-1">
                                                        <span className={`block w-2 h-2 rounded-full ${lifecycleDot(h.type)}`} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-base text-black leading-snug">
                                                            <span className="font-semibold">
                                                                {lifecycleLabel(h.type)}
                                                            </span>
                                                            {h.note && (
                                                                <span className="text-black"> — {h.note}</span>
                                                            )}
                                                        </p>
                                                        <p className="text-sm text-black mt-0.5">
                                                            {fmtDate(h.at)} · {h.by}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </>
                        )}

                        {mode === 'edit' && (
                            <EditMode
                                form={editForm}
                                onChange={onChange}
                                onCancel={() => setMode('view')}
                                onSave={handleSaveEdit}
                                busy={busy}
                                categories={allCategories()}
                            />
                        )}
                    </div>
                </div>

                {/* ============ Footer ============ */}
                {mode === 'view' && (
                    <div className="px-6 sm:px-8 py-4 border-t border-black/50 flex flex-wrap justify-end gap-3 bg-white">
                        {canDelete && !isDeleted && (
                            <button
                                onClick={() => setConfirmAction({ type: 'delete' })}
                                disabled={busy}
                                className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium bg-[#8e0303] text-white hover:bg-[#6d0202] transition-all duration-300 ease-in-out disabled:opacity-50"
                            >
                                Delete
                            </button>
                        )}
                        {canEdit && !isDeleted && !isPending && (
                            <button
                                onClick={() => setMode('edit')}
                                className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium text-black bg-white border border-black hover:bg-black hover:text-white transition-all duration-300 ease-in-out"
                            >
                                <FaEdit className="w-4 h-4" />
                                Edit
                            </button>
                        )}
                        {canApprove && isPending && !isDeleted && (
                            <>
                                <button
                                    onClick={() => setConfirmAction({ type: 'reject' })}
                                    disabled={busy}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium bg-[#8e0303] text-white hover:bg-[#6d0202] transition-all duration-300 ease-in-out disabled:opacity-50"
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => setConfirmAction({ type: 'approve' })}
                                    disabled={busy}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium bg-[#017d01] text-white hover:bg-[#076807] transition-all duration-300 ease-in-out disabled:opacity-50"
                                >
                                    Approve
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {confirmAction?.type === 'delete' && (
                <DeleteConfirm
                    asset={asset}
                    busy={busy}
                    onCancel={() => setConfirmAction(null)}
                    onConfirm={runConfirmedAction}
                />
            )}
            {confirmAction?.type === 'reject' && (
                <RejectConfirm
                    asset={asset}
                    busy={busy}
                    onCancel={() => setConfirmAction(null)}
                    onConfirm={runConfirmedAction}
                    onReasonChange={(reason) =>
                        setConfirmAction((prev) => ({ ...prev, reason }))
                    }
                />
            )}
            {confirmAction?.type === 'approve' && (
                <ApproveConfirm
                    asset={asset}
                    busy={busy}
                    onCancel={() => setConfirmAction(null)}
                    onConfirm={runConfirmedAction}
                />
            )}
        </div>,
        document.body
    );
};

/* ---------------- sub-components ---------------- */

const SectionHeading = ({ children }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="w-1 h-5 bg-[#0021b2]" />
        <h3 className="text-base font-semibold text-black uppercase tracking-wider">
            {children}
        </h3>
    </div>
);

const DetailItem = ({ label, value }) => (
    <div className="min-w-0">
        <p className="text-sm font-medium text-black mb-1.5">
            {label}
        </p>
        <p className="text-base text-black leading-snug break-all font-medium">
            {value}
        </p>
    </div>
);

const EditMode = ({ form, onChange, onCancel, onSave, busy, categories }) => (
    <div className="space-y-8">
        <section>
            <SectionHeading>Basic Details</SectionHeading>
            <div className="space-y-4">
                <Field label="Asset Title" name="title" value={form.title} onChange={onChange} />
                <Field label="Description" name="description" value={form.description} onChange={onChange} />
            </div>
        </section>

        <div className="h-px bg-black/15" />

        <section>
            <SectionHeading>Classification</SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-base font-medium text-black mb-1.5">
                        Category
                    </label>
                    <select
                        name="categoryId"
                        value={form.categoryId}
                        onChange={onChange}
                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                    >
                        {categories.map((c) => (
                            <option key={c.id} value={c.id} className="bg-white text-black">
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-base font-medium text-black mb-1.5">
                        Ward
                    </label>
                    <select
                        name="wardId"
                        value={form.wardId}
                        onChange={onChange}
                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                    >
                        {MOCK_WARDS.map((w) => (
                            <option key={w.id} value={w.id} className="bg-white text-black">
                                {w.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </section>

        <div className="h-px bg-black/15" />

        <section>
            <SectionHeading>Acquisition</SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Acquisition Date" name="acquisitionDate" type="date" value={form.acquisitionDate} onChange={onChange} />
                <Field label="Acquisition Cost (NPR)" name="acquisitionCost" type="number" value={form.acquisitionCost} onChange={onChange} />
            </div>
        </section>

        <div className="h-px bg-black/15" />

        <section>
            <SectionHeading>Depreciation</SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-base font-medium text-black mb-1.5">
                        Method
                    </label>
                    <select
                        name="depreciationMethod"
                        value={form.depreciationMethod}
                        onChange={onChange}
                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                    >
                        {DEPRECIATION_METHODS.map((m) => (
                            <option key={m.code} value={m.code} className="bg-white text-black">
                                {m.label}
                            </option>
                        ))}
                    </select>
                </div>
                <Field label="Useful Life (years)" name="usefulLifeYears" type="number" value={form.usefulLifeYears} onChange={onChange} />
            </div>
        </section>

        <div className="flex justify-end gap-3 pt-2">
            <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 text-base font-medium text-black bg-white border border-black hover:bg-black hover:text-white transition-all duration-300 ease-in-out"
            >
                Cancel
            </button>
            <button
                type="button"
                onClick={onSave}
                disabled={busy}
                className="px-5 py-2.5 text-base font-medium bg-[#0021b2] text-white hover:bg-[#0020ad] disabled:opacity-50 transition-all duration-300 ease-in-out"
            >
                {busy ? 'Saving…' : 'Save Changes'}
            </button>
        </div>
    </div>
);

const Field = ({ label, ...props }) => (
    <div>
        <label className="block text-base font-medium text-black mb-1.5">
            {label}
        </label>
        <input
            {...props}
            className="w-full px-3 py-2.5 bg-white border border-black text-black placeholder-black/60 text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2]"
        />
    </div>
);

/* ---------------- confirm dialogs ---------------- */

const DeleteConfirm = ({ asset, busy, onCancel, onConfirm }) => {
    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="bg-white border border-black/50 w-full max-w-md shadow-2xl rounded-4xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="h-0.5 w-full bg-[#8e0303]" />

                <div className="px-6 sm:px-8 pt-8 pb-6">
                    <div className="flex justify-center mb-5">
                        <IoCloseCircleSharp className="w-10 h-10 text-[#8e0303]" />
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-sm font-mono uppercase tracking-normal text-black mb-2">
                            Delete Asset
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug tracking-tight">
                            {asset.title}
                        </h2>
                        <p className="text-base text-black mt-3 leading-relaxed max-w-xs mx-auto">
                            This soft-deletes the asset — the record is kept for audit but hidden from the register.
                        </p>
                    </div>

                    <div className="border border-black/20 bg-white divide-y divide-black/10">
                        <MetadataRow label="Code" value={asset.assetCode} mono />
                        <MetadataRow label="Category" value={asset.categoryName ?? '—'} />
                        <MetadataRow label="Ward" value={asset.wardName ?? '—'} />
                    </div>
                </div>

                <div className="border-t border-black/20 px-6 sm:px-8 py-4 flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="flex-1 px-5 py-2.5 text-base font-medium text-black bg-white border border-black hover:bg-black/5 transition-all duration-300 ease-in-out disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="flex-1 px-5 py-2.5 text-base font-medium bg-[#8e0303] hover:bg-[#6d0202] text-white transition-all duration-300 ease-in-out disabled:opacity-50"
                    >
                        {busy ? 'Deleting…' : 'Yes, delete'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const RejectConfirm = ({ asset, busy, onCancel, onConfirm, onReasonChange }) => {
    const [reason, setReason] = useState('');

    const handleChange = (e) => {
        setReason(e.target.value);
        onReasonChange(e.target.value);
    };

    const handleConfirm = () => {
        if (!reason.trim()) {
            toast.error('Please provide a reason for rejection');
            return;
        }
        onConfirm();
    };

    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="bg-white border border-black/50 w-full max-w-md shadow-2xl rounded-4xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="h-0.5 w-full bg-[#8e0303]" />

                <div className="px-6 sm:px-8 pt-8 pb-6">
                    <div className="flex justify-center mb-5">
                        <IoCloseCircleSharp className="w-10 h-10 text-[#8e0303]" />
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-sm font-mono uppercase tracking-normal text-black mb-2">
                            Reject Asset
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug tracking-tight">
                            {asset.title}
                        </h2>
                        <p className="text-base text-black mt-3 leading-relaxed max-w-xs mx-auto">
                            The asset moves to <span className="font-semibold">Cancelled</span>.
                            The reason is recorded in the audit trail and shown on the asset's lifecycle.
                        </p>
                    </div>

                    <div>
                        <label className="block text-base font-medium text-black mb-1.5">
                            Reason for rejection
                        </label>
                        <textarea
                            value={reason}
                            onChange={handleChange}
                            rows={3}
                            placeholder="e.g. Duplicate entry, verification failed…"
                            autoFocus
                            className="w-full px-3 py-2.5 bg-white border border-black text-black placeholder-black/60 text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] resize-none"
                        />
                    </div>
                </div>

                <div className="border-t border-black/20 px-6 sm:px-8 py-4 flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="flex-1 px-5 py-2.5 text-base font-medium text-black bg-white border border-black hover:bg-black/5 transition-all duration-300 ease-in-out disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={busy || !reason.trim()}
                        className="flex-1 px-5 py-2.5 text-base font-medium bg-[#8e0303] hover:bg-[#6d0202] text-white transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {busy ? 'Rejecting…' : 'Yes, reject'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const ApproveConfirm = ({ asset, busy, onCancel, onConfirm }) => {
    return createPortal(
        <div
            className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="bg-white border border-black/50 w-full max-w-md shadow-2xl rounded-4xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="h-0.5 w-full bg-[#017d01]" />

                <div className="px-6 sm:px-8 pt-8 pb-6">
                    <div className="flex justify-center mb-5">
                        <FaCheckCircle className="w-10 h-10 text-[#017d01]" />
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-sm font-mono uppercase tracking-normal text-black mb-2">
                            Approve Asset
                        </p>
                        <h2 className="text-2xl font-semibold text-black leading-snug tracking-tight">
                            {asset.title}
                        </h2>
                        <p className="text-base text-black mt-3 leading-relaxed max-w-xs mx-auto">
                            The asset will move to <span className="font-semibold">Active</span> and
                            become part of the official register.
                        </p>
                    </div>

                    <div className="border border-black/20 bg-white divide-y divide-black/10">
                        <MetadataRow label="Code" value={asset.assetCode} mono />
                        <MetadataRow label="Category" value={asset.categoryName ?? '—'} />
                        <MetadataRow label="Ward" value={asset.wardName ?? '—'} />
                    </div>
                </div>

                <div className="border-t border-black/20 px-6 sm:px-8 py-4 flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="flex-1 px-5 py-2.5 text-base font-medium text-black bg-white border border-black hover:bg-black/5 transition-all duration-300 ease-in-out disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="flex-1 px-5 py-2.5 text-base font-medium bg-[#017d01] hover:bg-[#076807] text-white transition-all duration-300 ease-in-out disabled:opacity-50"
                    >
                        {busy ? 'Approving…' : 'Yes, approve'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const MetadataRow = ({ label, value, mono = false }) => (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
        <span className="text-sm font-medium text-black">
            {label}
        </span>
        <span className={`text-base text-black font-medium truncate ${mono ? 'font-mono' : ''}`}>
            {value}
        </span>
    </div>
);

export default AssetDetailDrawer;