import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaUserCircle, FaLock } from 'react-icons/fa';
import { GrNotification, GrTransaction } from "react-icons/gr";
import { IoArrowBackOutline } from 'react-icons/io5';
import Footer from '../Common/Footer';
import PageToolbar from '../Common/PageToolbar';
import UnifiedSidebar from '../Sidebars/UnifiedSidebar';
import ProfileHeader from './ProfileHeader';
import ProfileDetailsTab from './ProfileDetailsTab';
import LoginHistoryTab from './LoginHistoryTab';
import NotificationsTab from './NotificationsTab';
import SecurityTab from './SecurityTab';
import { useAuth } from '../Context/AuthContext';

const UNIVERSAL_ADMIN_USERNAME = 'admin.gaurishankar';

const ALL_TABS = [
    { id: 'details',       label: 'Profile Details',     Icon: FaUserCircle },
    { id: 'security',      label: 'Password & Security', Icon: FaLock },
    { id: 'notifications', label: 'Notifications',       Icon: GrNotification },
    { id: 'history',       label: 'Login History',       Icon: GrTransaction },
];

const VALID_TAB_IDS = new Set(ALL_TABS.map((t) => t.id));

const ProfilePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const initialTab = (() => {
        const t = searchParams.get('tab');
        return t && VALID_TAB_IDS.has(t) ? t : 'details';
    })();

    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        const t = searchParams.get('tab');
        if (t && VALID_TAB_IDS.has(t)) {
            setActiveTab(t);
        }
    }, [searchParams]);

    const isUniversalAdmin = user?.username === UNIVERSAL_ADMIN_USERNAME;
    const TABS = isUniversalAdmin
        ? ALL_TABS.filter((t) => t.id !== 'security')
        : ALL_TABS;

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <div className="h-screen bg-white flex overflow-hidden">
            <UnifiedSidebar />

            <div className="flex-1 flex flex-col min-w-0 h-screen">
                <div className="flex-1 p-6 lg:px-8 lg:pt-4 lg:pb-8 overflow-y-auto content-scroll bg-white min-h-0">
                    <PageToolbar />

                    <button
                        type="button"
                        onClick={handleBack}
                        aria-label="Back"
                        className="mb-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0021b2] text-white hover:bg-[#0020ad] transition-colors"
                    >
                        <IoArrowBackOutline className="w-5 h-5 text-white" />
                    </button>

                    <ProfileHeader />

                    <div className="mb-6 overflow-x-auto hide-scrollbar">
                        <div className="flex gap-2 border-b border-black/20 min-w-max">
                            {TABS.map(({ id, label, Icon }) => {
                                const isActive = activeTab === id;
                                return (
                                    <button
                                        key={id}
                                        onClick={() => setActiveTab(id)}
                                        className={`flex items-center gap-2 px-4 py-2.5 text-base font-medium transition-colors whitespace-nowrap ${
                                            isActive
                                                ? 'bg-[#0021b2] text-white'
                                                : 'text-black hover:bg-black/5'
                                        }`}
                                    >
                                        <Icon className="w-5 h-5 shrink-0" />
                                        <span>{label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {activeTab === 'details'       && <ProfileDetailsTab />}
                    {activeTab === 'security'      && <SecurityTab />}
                    {activeTab === 'notifications' && <NotificationsTab />}
                    {activeTab === 'history'       && <LoginHistoryTab />}
                </div>

                <div className="border-t border-black/50">
                    <Footer />
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;