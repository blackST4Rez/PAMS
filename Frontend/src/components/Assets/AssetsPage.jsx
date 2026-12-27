import { useMemo, useState } from 'react';
import Footer from '../Common/Footer';
import Loader from '../Common/Loader';
import PageToolbar from '../Common/PageToolbar';
import UnifiedSidebar from '../Sidebars/UnifiedSidebar';
import AssetsTable from './AssetsTable';
import AssetFilters from './AssetFilters';
import RegisterAssetModal from './RegisterAssetModal';
import AssetDetailDrawer from './AssetDetailDrawer';
import { useAuth } from '../Context/AuthContext';
import { useAssets } from '../Context/AssetsContext';

const AssetsPage = () => {
    const { hasPermission, loading: authLoading } = useAuth();
    const { allAssets, loading: assetsLoading } = useAssets();

    const [showRegister, setShowRegister] = useState(false);
    const [selectedAssetId, setSelectedAssetId] = useState(null);

    const [filters, setFilters] = useState({
        search: '',
        categoryId: '',
        wardId: '',
        status: '',
    });

    const filteredAssets = useMemo(() => {
        const rows = allAssets();
        const q = filters.search.trim().toLowerCase();

        return rows.filter((a) => {
            if (filters.categoryId && a.categoryId !== filters.categoryId) return false;
            if (filters.wardId && a.wardId !== filters.wardId) return false;
            if (filters.status && a.status !== filters.status) return false;

            if (q) {
                const haystack = [
                    a.assetCode, a.title, a.description, a.categoryName, a.wardName,
                ].filter(Boolean).join(' ').toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [allAssets, filters]);

    if (authLoading || assetsLoading) {
        return (
            <div className="h-screen bg-white flex overflow-hidden">
                <UnifiedSidebar />
                <div className="flex-1 flex flex-col min-w-0 h-screen">
                    <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-white flex items-center justify-center">
                        <Loader />
                    </div>
                    <Footer />
                </div>
            </div>
        );
    }

    if (!hasPermission('asset.view')) {
        return (
            <div className="h-screen bg-white flex overflow-hidden">
                <UnifiedSidebar />
                <div className="flex-1 flex flex-col min-w-0 h-screen">
                    <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-white overflow-y-auto content-scroll min-h-0">
                        <div className="bg-white border border-black p-8 max-w-xl border-l-10 border-l-[#0021b2]">
                            <h2 className="text-lg font-semibold text-black mb-2">Access Denied</h2>
                            <p className="text-black text-sm">
                                You do not have permission to view assets.
                            </p>
                        </div>
                    </div>
                    <Footer />
                </div>
            </div>
        );
    }

    const canCreate = hasPermission('asset.create');

    return (
        <div className="h-screen bg-white flex overflow-hidden">
            <UnifiedSidebar />

            <div className="flex-1 flex flex-col min-w-0 h-screen">
                <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto content-scroll bg-white min-h-0">
                    <PageToolbar />

                    <div className="mt-5 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="itext text-4xl font-semibold text-black">Asset Registry</h1>
                            <p className="itext text-black text-lg mt-1 font-semibold">
                                Register, review, and manage municipal assets
                            </p>
                        </div>
                        {canCreate && (
                            <button
                                onClick={() => setShowRegister(true)}
                                className="px-5 py-2.5 bg-[#0021b2] text-white font-medium hover:bg-[#0020ad] transition-colors whitespace-nowrap"
                            >
                                + Register Asset
                            </button>
                        )}
                    </div>

                    <AssetFilters
                        filters={filters}
                        onChange={setFilters}
                        resultCount={filteredAssets.length}
                    />

                    <AssetsTable
                        assets={filteredAssets}
                        onRowClick={(id) => setSelectedAssetId(id)}
                    />
                </div>

                <Footer />
            </div>

            {showRegister && (
                <RegisterAssetModal onClose={() => setShowRegister(false)} />
            )}

            {selectedAssetId && (
                <AssetDetailDrawer
                    assetId={selectedAssetId}
                    onClose={() => setSelectedAssetId(null)}
                />
            )}
        </div>
    );
};

export default AssetsPage;