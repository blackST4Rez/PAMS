import { useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { IoCloseCircleSharp } from 'react-icons/io5';
import { useAuth } from '../Context/AuthContext';
import { useAssets } from '../Context/AssetsContext';
import { useCategories } from '../Context/CategoriesContext';
import {
    MOCK_WARDS,
    DEPRECIATION_METHODS,
} from '../mock/mockAssets';

const RegisterAssetModal = ({ onClose }) => {
    const { user } = useAuth();
    const { addAsset } = useAssets();
    const { allCategories } = useCategories();

    const categories = allCategories().filter((c) => !c.deactivatedAt);

    const [form, setForm] = useState({
        title: '',
        description: '',
        acquisitionDate: '',
        acquisitionCost: '',
        usefulLifeYears: '',
    });
    const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
    const [wardId, setWardId] = useState(MOCK_WARDS[0]?.id ?? '');
    const [depreciationMethod, setDepreciationMethod] = useState('STRAIGHT_LINE');
    const [busy, setBusy] = useState(false);

    const onChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const onCategoryChange = (e) => {
        const id = e.target.value;
        setCategoryId(id);

        const cat = categories.find((c) => c.id === id);
        if (cat) {
            setDepreciationMethod(cat.defaultDepreciationMethod ?? 'STRAIGHT_LINE');
            setForm((prev) => ({
                ...prev,
                usefulLifeYears: cat.usefulLifeYears ?? '',
            }));
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            toast.error('Asset title is required');
            return;
        }
        if (!form.acquisitionDate) {
            toast.error('Acquisition date is required');
            return;
        }
        const cost = Number(form.acquisitionCost);
        if (!Number.isFinite(cost) || cost <= 0) {
            toast.error('Acquisition cost must be a positive number');
            return;
        }

        setBusy(true);
        try {
            addAsset({
                title: form.title.trim(),
                description: form.description.trim(),
                categoryId,
                wardId,
                acquisitionDate: form.acquisitionDate,
                acquisitionCost: cost,
                depreciationMethod,
                usefulLifeYears: form.usefulLifeYears
                    ? Number(form.usefulLifeYears)
                    : null,
                createdBy: user?.username ?? 'unknown',
            });

            toast.success('Asset registered — awaiting review');
            onClose();
        } catch (err) {
            toast.error(err.message || 'Failed to register asset');
        } finally {
            setBusy(false);
        }
    };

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
                {/* Header */}
                <div className="px-6 sm:px-8 py-4 border-b border-black/50 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold text-black">Register New Asset</h2>
                        <p className="text-base text-black/70 mt-0.5">
                            Fill in the asset details below
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-[#ba0000] transition-all duration-300 hover:rotate-90 ease-in-out"
                        aria-label="Close"
                    >
                        <IoCloseCircleSharp className="w-8 h-8" />
                    </button>
                </div>

                {/* Form body */}
                <div className="overflow-y-auto hide-scrollbar">
                    <form onSubmit={onSubmit} id="register-asset-form" className="px-6 sm:px-8 py-6 space-y-8">
                        {/* Section 1: Basic Details */}
                        <section>
                            <SectionHeading>Basic Details</SectionHeading>
                            <div className="space-y-4">
                                <Field
                                    label="Asset Title"
                                    name="title"
                                    value={form.title}
                                    onChange={onChange}
                                    placeholder="e.g. Town Hall Building"
                                    required
                                />
                                <Field
                                    label="Description"
                                    name="description"
                                    value={form.description}
                                    onChange={onChange}
                                    placeholder="Brief description of the asset"
                                />
                            </div>
                        </section>

                        <div className="h-px bg-black/15" />

                        {/* Section 2: Classification */}
                        <section>
                            <SectionHeading>Classification</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-base font-medium text-black mb-1.5">
                                        Category
                                    </label>
                                    <select
                                        value={categoryId}
                                        onChange={onCategoryChange}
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
                                        value={wardId}
                                        onChange={(e) => setWardId(e.target.value)}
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

                        {/* Section 3: Acquisition */}
                        <section>
                            <SectionHeading>Acquisition</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field
                                    label="Acquisition Date"
                                    name="acquisitionDate"
                                    type="date"
                                    value={form.acquisitionDate}
                                    onChange={onChange}
                                    required
                                />
                                <Field
                                    label="Acquisition Cost (NPR)"
                                    name="acquisitionCost"
                                    type="number"
                                    value={form.acquisitionCost}
                                    onChange={onChange}
                                    placeholder="0"
                                    min={0}
                                    required
                                />
                            </div>
                        </section>

                        <div className="h-px bg-black/15" />

                        {/* Section 4: Depreciation */}
                        <section>
                            <SectionHeading>Depreciation</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-base font-medium text-black mb-1.5">
                                        Method
                                    </label>
                                    <select
                                        value={depreciationMethod}
                                        onChange={(e) => setDepreciationMethod(e.target.value)}
                                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                                    >
                                        {DEPRECIATION_METHODS.map((m) => (
                                            <option key={m.code} value={m.code} className="bg-white text-black">
                                                {m.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <Field
                                    label="Useful Life (years)"
                                    name="usefulLifeYears"
                                    type="number"
                                    value={form.usefulLifeYears}
                                    onChange={onChange}
                                    placeholder="e.g. 20"
                                    min={0}
                                />
                            </div>
                        </section>

                        {/* Info note */}
                        <div className="border-l-[6px] border-l-[#0021b2] bg-black/5 px-4 py-3">
                            <p className="text-base text-black leading-relaxed">
                                Newly registered assets start as{' '}
                                <span className="text-yellow-700 font-semibold">Awaiting Review</span>{' '}
                                and become{' '}
                                <span className="text-green-700 font-semibold">Active</span>{' '}
                                once approved.
                            </p>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 sm:px-8 py-4 border-t border-black/50 flex justify-end gap-3 bg-white">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 text-black border border-black text-base font-medium hover:bg-black/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="register-asset-form"
                        disabled={busy}
                        className="px-5 py-2.5 bg-[#0021b2] text-white text-base font-medium hover:bg-[#0020ad] disabled:opacity-50 transition-colors"
                    >
                        {busy ? 'Creating…' : 'Create Asset'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const SectionHeading = ({ children }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="w-1 h-5 bg-[#0021b2]" />
        <h3 className="text-base font-semibold text-black uppercase tracking-wider">
            {children}
        </h3>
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

export default RegisterAssetModal;