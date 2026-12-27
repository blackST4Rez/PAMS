import { FaSearch, FaTimes } from 'react-icons/fa';
import {
    MOCK_ASSET_CATEGORIES,
    MOCK_WARDS,
    ASSET_STATUSES,
} from '../mock/mockAssets';

const AssetFilters = ({ filters, onChange }) => {
    const setField = (key, value) =>
        onChange({ ...filters, [key]: value });

    const hasAnyFilter =
        filters.search.trim() !== '' ||
        filters.categoryId !== '' ||
        filters.wardId !== '' ||
        filters.status !== '';

    const clearAll = () =>
        onChange({
            search: '',
            categoryId: '',
            wardId: '',
            status: '',
        });

    return (
        <div className="mb-6">
            <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1 min-w-50">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black pointer-events-none" />
                    <input
                        type="text"
                        value={filters.search}
                        onChange={(e) => setField('search', e.target.value)}
                        placeholder="Search by code, title, description…"
                        className="w-full pl-10 pr-10 py-3 bg-white border border-black text-black placeholder-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition"
                    />
                    {hasAnyFilter && (
                        <button
                            onClick={clearAll}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-black/70 transition-colors"
                            aria-label="Clear filters"
                            title="Clear filters"
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    )}
                </div>

                <select
                    value={filters.categoryId}
                    onChange={(e) => setField('categoryId', e.target.value)}
                    className="w-full lg:w-48 px-3 py-3 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                >
                    <option value="" className="bg-white text-black">All Categories</option>
                    {MOCK_ASSET_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id} className="bg-white text-black">
                            {c.name}
                        </option>
                    ))}
                </select>

                <select
                    value={filters.wardId}
                    onChange={(e) => setField('wardId', e.target.value)}
                    className="w-full lg:w-40 px-3 py-3 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                >
                    <option value="" className="bg-white text-black">All Wards</option>
                    {MOCK_WARDS.map((w) => (
                        <option key={w.id} value={w.id} className="bg-white text-black">
                            {w.name}
                        </option>
                    ))}
                </select>

                <select
                    value={filters.status}
                    onChange={(e) => setField('status', e.target.value)}
                    className="w-full lg:w-52 px-3 py-3 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                >
                    <option value="" className="bg-white text-black">All Statuses</option>
                    {ASSET_STATUSES.map((s) => (
                        <option key={s.code} value={s.code} className="bg-white text-black">
                            {s.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default AssetFilters;