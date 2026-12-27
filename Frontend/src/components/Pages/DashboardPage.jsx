import Footer from '../Common/Footer';
import PageToolbar from '../Common/PageToolbar';
import UnifiedSidebar from '../Sidebars/UnifiedSidebar';
import { useAuth } from '../Context/AuthContext';

const DashboardPage = () => {
    const { user } = useAuth();
    const roleLabel = user?.roles?.[0]?.replace(/_/g, ' ') || 'User';

    return (
        <div className="h-screen bg-white flex overflow-hidden">
            <UnifiedSidebar />

            <div className="flex-1 flex flex-col min-w-0 h-screen">
                <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto content-scroll bg-white min-h-0">
                    <PageToolbar />

                    {/* lg:pl-14 = 56px: aligns with the search icon (36px pl-9 + 20px extra visual offset) */}
                    <div className="mt-5 mb-6">
                        <h1 className="itext text-4xl text-black font-semibold">
                            Welcome, {user?.fullName || user?.username}
                        </h1>
                        <p className="itext text-black text-lg mt-1 font-semibold">
                            {roleLabel} Dashboard
                        </p>

                        <div className="bg-white border border-black/50 mt-6 p-6 lg:p-8 border-l-10 border-l-[#0021b2]">
                            <p className="text-black text-base lg:text-lg leading-relaxed font-semibold">
                                Use the sidebar to navigate to the features available to
                                you. Everything you have access to is listed there.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-t border-black/50">
                    <Footer />
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;