import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';

const STATUS_SCHEMA = {
    success: { label: 'Success', Icon: FaCheckCircle, color: 'text-green-700' },
    failed: { label: 'Failed', Icon: FaTimesCircle, color: 'text-red-700' },
};

const formatTime = (iso) =>
    new Date(iso)
        .toLocaleString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        })
        .replace(/\s?(am|pm)$/i, (m) => m.toUpperCase());

const LoginHistoryTab = () => {
    const { loginHistory } = useAuth();

    const rows = [...loginHistory]
        .map((e) => ({
            id: e.id,
            action: e.action ?? 'Login',
            status: e.status ?? (e.successful ? 'success' : 'failed'),
            at: e.at ?? e.loginAt,
        }))
        .sort((a, b) => new Date(b.at) - new Date(a.at));

    return (
        <div className="max-w-4xl bg-white">
            <h2 className="text-xl font-semibold text-black mb-4 flex flex-wrap items-center gap-2 border-l-5 border-l-[#0021b2] pl-2">
                Log In History
            </h2>

            {rows.length === 0 ? (
                <p className="text-black text-base py-12 text-center">No login history yet.</p>
            ) : (
                <div className="overflow-y-auto max-h-96 hide-scrollbar">
                    <ol className="relative border-l-2 border-black/10 ml-2 pl-5 space-y-4 py-2">
                        {rows.map(({ id, action, status, at }) => {
                            const { label: statusLabel, Icon: StatusIcon, color } =
                                STATUS_SCHEMA[status] ?? STATUS_SCHEMA.failed;

                            return (
                                <li key={id} className="relative">
                                    <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#0021b2] border-2 border-white" />
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-base font-semibold text-black">{action}</p>
                                            <p className="text-sm text-black/70 whitespace-nowrap">{formatTime(at)}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${color}`}>
                                            <StatusIcon className="w-4 h-4" />
                                            {statusLabel}
                                        </span>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            )}
        </div>
    );
};

export default LoginHistoryTab;