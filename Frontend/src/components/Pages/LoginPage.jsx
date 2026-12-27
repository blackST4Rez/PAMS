import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BiUser, BiLock, BiArrowFromLeft, BiArrowBack } from 'react-icons/bi';
import { FaExclamationTriangle, FaEye, FaEyeSlash } from 'react-icons/fa';
import Header from '../Common/Header';
import Footer from '../Common/Footer';
import { useAuth } from '../Context/AuthContext';
import SignIn from '../../assets/SignIn.jpg';

const isDeactivated = (msg) => /deactivat/i.test(msg);

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await login(username, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setBusy(false);
        }
    };

    const clearError = () => {
        setError('');
        setPassword('');
    };

    const background = (
        <div
            className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-95"
            style={{ backgroundImage: `url(${SignIn})` }}
            aria-hidden="true"
        />
    );

    {/* ---------- Deactivated account screen ---------- */}
    if (error && isDeactivated(error)) {
        return (
            <div className="min-h-screen bg-bg-page flex flex-col relative overflow-x-hidden">
                {background}
                <Header />

                <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold italic text-red-400 text-center drop-shadow-md mb-6">
                        Account Deactivated
                    </h2>

                    <div className="relative max-w-md w-full bg-bg-panel p-4 sm:p-10 lg:p-12 shadow-2xl">
                        <div className="flex flex-col items-center text-center mb-5">
                            <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mb-4">
                                <FaExclamationTriangle className="w-6 h-6 sm:w-7 sm:h-7 text-red-400" />
                            </div>
                            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                                {error}
                            </p>
                        </div>

                        <div className="flex justify-center">
                            <button
                                onClick={clearError}
                                className="inline-flex items-center gap-2 text-sm font-medium text-accent-soft hover:text-accent transition-colors"
                            >
                                <BiArrowBack className="w-4 h-4" />
                                Back
                            </button>
                        </div>
                    </div>
                </div>

                <Footer />
            </div>
        );
    }

    {/* ---------- Normal login ---------- */}
    return (
        <div className="min-h-screen bg-bg-page flex flex-col relative overflow-x-hidden">
            {background}
            <Header />

            <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-10">
                <h2 className="itext text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-black text-center mb-2">
                    Welcome Back
                </h2>

                <p className="text-base sm:text-lg md:text-xl text-black text-center mb-3">
                    Manage Your Assets
                </p>

                <div className="relative max-w-md w-full bg-bg-panel p-4 sm:p-6 lg:p-8">
                    <form className="space-y-4" onSubmit={onSubmit}>
                        <div>
                            <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                Username
                            </label>
                            <div className="relative">
                                <BiUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                <input
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Username"
                                    className="w-full pl-10 pr-3 py-3 text-base bg-white/50 border border-black text-black placeholder-black focus:ring focus:ring-[#0021b2] focus:outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <BiLock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Password"
                                    className="w-full pl-10 pr-11 py-3 text-base bg-white/50 border border-black text-black placeholder-black focus:ring focus:ring-[#0021b2] focus:outline-none transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#0021b2] focus:text-[#0021b2] transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <FaEyeSlash className="w-4 h-4" />
                                    ) : (
                                        <FaEye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 px-4 py-3 bg-red-500/10 border border-red-500/30 text-status-error text-sm"
                            >
                                <FaExclamationTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            disabled={busy}
                            type="submit"
                            className="w-full flex items-center justify-center gap-3 bg-[#0021b2] text-white px-6 py-3 font-semibold text-base sm:text-lg hover:bg-[#0020ad] disabled:opacity-60 transition-colors"
                        >
                            <span>Sign In</span>
                            <BiArrowFromLeft className="w-5 h-5" />
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="font-semibold text-sm sm:text-base">
                            Don't have an account ?{' '}
                            <Link
                                to="/register"
                                className="font-semibold text-sm sm:text-base hover:text-[#0021b2] hover:underline"
                            >
                                Sign up
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default LoginPage;