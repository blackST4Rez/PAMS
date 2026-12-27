import { useState } from 'react';
import Footer from '../Common/Footer';
import Loader from '../Common/Loader';
import PageToolbar from '../Common/PageToolbar';
import UnifiedSidebar from '../Sidebars/UnifiedSidebar';
import UsersTable from './UsersTable';
import PendingRegistrationsTable from './PendingResgistrationTable';
import RegisterUserModal from './RegisterUserModal';
import { useAuth } from '../Context/AuthContext';

const UsersPage = () => {
    const { hasPermission, loading } = useAuth();
    const [showRegister, setShowRegister] = useState(false);

    if (loading) {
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

    if (!hasPermission('admin.users')) {
        return (
            <div className="h-screen bg-white flex overflow-hidden">
                <UnifiedSidebar />
                <div className="flex-1 flex flex-col min-w-0 h-screen">
                    <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-white overflow-y-auto content-scroll min-h-0">
                        <div className="bg-white border border-black p-8 max-w-xl border-l-10 border-l-[#0021b2]">
                            <h2 className="text-lg font-semibold text-black mb-2">Access Denied</h2>
                            <p className="text-black text-sm">
                                You do not have permission to manage users.
                            </p>
                        </div>
                    </div>
                    <Footer />
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-white flex overflow-hidden">
            <UnifiedSidebar />

            <div className="flex-1 flex flex-col min-w-0 h-screen">
                <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto content-scroll bg-white min-h-0">
                    <PageToolbar />

                    <div className="mt-5 mb-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="itext text-4xl font-semibold text-black">User Management</h1>
                                <p className="itext text-black text-lg mt-1 font-semibold">
                                    Approve registrations and assign roles
                                </p>
                            </div>
                            <button
                                onClick={() => setShowRegister(true)}
                                className="px-5 py-2.5 bg-[#0021b2] text-white font-medium hover:bg-[#0020ad] transition-colors whitespace-nowrap"
                            >
                                + Register New User
                            </button>
                        </div>
                    </div>

                    <PendingRegistrationsTable />
                    <UsersTable />
                </div>

                <Footer />
            </div>

            {showRegister && (
                <RegisterUserModal onClose={() => setShowRegister(false)} />
            )}
        </div>
    );
};

export default UsersPage;