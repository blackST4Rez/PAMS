import { useMemo, useState } from 'react';
import { FaEye, FaCheck } from 'react-icons/fa';
import Pagination, { useIsMobile } from '../Common/Pagination';
import { useAuth } from '../Context/AuthContext';
import { formatNPR } from '../Utils/formatCurrency';

const STATUS_TEXT = {
    ACTIVE: 'text-[#017d01]',
    MAINTENANCE: 'text-[#C22D17]',
    RETIRED: 'text-[#0021b2]',
    CANCELLED: 'text-[#8e0303]',
};

const MOBILE_PAGE_SIZE = 3;
const DESKTOP_PAGE_SIZE = 8;

const AssetsTable = ({ assets, onRowClick }) => {
    const { hasPermission } = useAuth();
    const canApprove = hasPermission('asset.approve');

    const isMobile = useIsMobile();
    const pageSize = isMobile ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE;

    const [page, setPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(assets.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = useMemo(
        () =>
            assets.slice(
                (safePage - 1) * pageSize,
                safePage * pageSize
            ),
        [assets, safePage, pageSize]
    );

    if (assets.length === 0) {
        return (
            <div className="bg-white py-6">
                <p className="text-black text-base py-8 text-center">
                    No assets match the current filters.
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* ---- Mobile cards ---- */}
            <div className="sm:hidden space-y-3">
                {paged.map((a) => {
                    const statusClass =
                        STATUS_TEXT[a.status] ?? 'text-black';

                    return (
                        <div
                            key={a.id}
                            className="bg-[#ededed] border-l-5 border-[#0021db] p-4 space-y-3"
                        >
                            {/* Top row — code + status */}
                            <div className="flex items-center justify-between gap-3">
                                <p className="itext italic text-xs font-mono font-semibold uppercase tracking-wider text-black truncate">
                                    {a.assetCode}
                                </p>
                                <span className={`text-sm font-medium shrink-0 ${statusClass}`}>
                                    {a.statusMeta.label}
                                </span>
                            </div>

                            {/* Title */}
                            <p className="text-base font-semibold text-black leading-snug">
                                {a.title}
                            </p>

                            {/* Details grid */}
                            <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-1">
                                <div>
                                    <p className="itext italic text-xs font-semibold uppercase tracking-wider text-black mb-0.5">
                                        Category
                                    </p>
                                    <p className="text-sm text-black truncate">
                                        {a.categoryName}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="itext italic text-xs font-semibold uppercase tracking-wider text-black mb-0.5">
                                        Ward
                                    </p>
                                    <p className="text-sm text-black truncate">
                                        {a.wardName}
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <p className="itext italic text-xs font-semibold uppercase tracking-wider text-black mb-0.5">
                                        Acquisition Cost
                                    </p>
                                    <p className="text-sm font-medium text-black">
                                        {formatNPR(a.acquisitionCost)}
                                    </p>
                                </div>
                            </div>

                            {/* Footer actions */}
                            <div className="pt-3 border-t border-black/20 flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => onRowClick(a.id)}
                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-black bg-black/20 px-3 py-2"
                                >
                                    <FaEye className="w-4 h-4" />
                                    View details
                                </button>
                                {canApprove && a.status === 'AWAITING_REVIEW' && (
                                    <button
                                        type="button"
                                        onClick={() => onRowClick(a.id)}
                                        className="inline-flex items-center gap-1.5 text-sm font-medium text-white bg-[#017d01] px-3 py-2"
                                    >
                                        Ready to review
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ---- Desktop table ---- */}
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full min-w-225 table-fixed border-collapse">
                    <colgroup>
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                        <col className="w-[14%]" />
                    </colgroup>
                    <thead>
                        <tr>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Code</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Title</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Category</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Ward</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Cost</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Status</th>
                            <th className="text-left text-sm font-semibold text-black uppercase tracking-wider pb-3 px-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paged.map((a) => (
                            <tr
                                key={a.id}
                                className="border-b border-black/30 hover:bg-black/5 transition-colors cursor-pointer"
                                onClick={() => onRowClick(a.id)}
                            >
                                <td className="py-3 px-4 align-middle text-base font-medium text-black">
                                    {a.assetCode}
                                </td>
                                <td className="py-3 px-4 align-middle text-base text-black wrap-break-word">
                                    {a.title}
                                </td>
                                <td className="py-3 px-4 align-middle text-base text-black">
                                    {a.categoryName}
                                </td>
                                <td className="py-3 px-4 align-middle text-base text-black">
                                    {a.wardName}
                                </td>
                                <td className="py-3 px-4 align-middle text-base text-black">
                                    {formatNPR(a.acquisitionCost)}
                                </td>
                                <td className="py-3 px-4 align-middle">
                                    <span className={`text-base font-medium ${STATUS_TEXT[a.status] ?? 'text-black'}`}>
                                        {a.statusMeta.label}
                                    </span>
                                </td>
                                <td
                                    className="py-3 px-4 align-middle"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex items-center gap-2 whitespace-nowrap">
                                        <button
                                            onClick={() => onRowClick(a.id)}
                                            className="inline-flex items-center gap-1.5 text-base font-medium px-3 py-2 text-black bg-black/20 transition-colors duration-300 ease-in-out"
                                        >
                                            <FaEye className="w-4 h-4" />
                                            View
                                        </button>
                                        {canApprove && a.status === 'AWAITING_REVIEW' && (
                                            <button
                                                onClick={() => onRowClick(a.id)}
                                                className="inline-flex items-center gap-1.5 text-base font-medium px-3 py-2 text-white bg-[#017d01] hover:bg-[#076807] transition-all duration-150 ease-in-out"
                                            >
                                                <FaCheck className="w-4 h-4" />
                                                Review
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination
                page={safePage}
                totalPages={totalPages}
                onPage={setPage}
            />
        </div>
    );
};

export default AssetsTable;