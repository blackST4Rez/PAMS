import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    BiUser, BiEnvelope, BiLock, BiArrowFromLeft, BiPhone, BiMapPin,
    BiCheckCircle,
} from 'react-icons/bi';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { IoArrowBackOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import Header from '../Common/Header';
import Footer from '../Common/Footer';
import { useAuth } from '../Context/AuthContext';
import SignUp from '../../assets/SignUp.jpg';

const WARD_OPTIONS = [
    'Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5',
    'Ward 6', 'Ward 7', 'Ward 8', 'Ward 9',
];

const RegisterPage = () => {
    const { submitRegistration } = useAuth();
    const navigate = useNavigate();
    const [submitted, setSubmitted] = useState(false);
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        municipality: 'Gaurishankar Rural Municipality',
        ward: 'Ward 3',
        password: '',
        confirmPassword: '',
        agree: false,
    });

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();

        if (!form.firstName.trim() || !form.lastName.trim()) {
            return toast.error('First and last name are required');
        }
        if (!form.email.trim()) {
            return toast.error('Email is required');
        }
        if (form.password.length < 8) {
            return toast.error('Password must be at least 8 characters');
        }
        if (form.password !== form.confirmPassword) {
            return toast.error('Passwords do not match');
        }
        if (!form.agree) {
            return toast.error('Please accept the Terms & Conditions');
        }

        setBusy(true);
        try {
            const username = form.email.split('@')[0].toLowerCase();

            submitRegistration({
                username,
                fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
                email: form.email.trim(),
                phone: form.phone.trim(),
                municipality: form.municipality,
                ward: form.ward,
                password: form.password,
            });

            setSubmitted(true);
        } catch (err) {
            toast.error(err.message || 'Registration failed');
        } finally {
            setBusy(false);
        }
    };

    const background = (
        <div
            className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-80"
            style={{ backgroundImage: `url(${SignUp})` }}
            aria-hidden="true"
        />
    );

    {/* Submitted state */}
    if (submitted) {
        return (
            <div className="min-h-screen flex flex-col relative overflow-x-hidden">
                {background}
                <Header />

                <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                    <h2 className="itext text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white text-center mb-4">
                        Registration Submitted
                    </h2>

                    <div className="relative max-w-lg w-full p-6 sm:p-8 text-center">
                        <BiCheckCircle className="w-12 h-12 sm:w-14 sm:h-14 text-[#0cf556] mx-auto mb-3" />
                        <p className="text-base sm:text-lg text-black leading-relaxed mb-4">
                            Your registration is pending approval. An administrator
                            will review your request and assign your role.
                        </p>

                        <div className="p-3 mb-4">
                            <p className="itext text-3xl sm:text-4xl text-[#00ff51] mb-3 text-center">
                                What happens next ?
                            </p>
                            <ul className="space-y-1.5 text-sm sm:text-md text-black font-semibold text-left inline-block">
                                <li className="flex items-start gap-3">
                                    <span className="text-black shrink-0 mt-0.5">•</span>
                                    <span>An admin reviews your request in the Users panel</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-black shrink-0 mt-0.5">•</span>
                                    <span>They assign you a role based on your department</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-black shrink-0 mt-0.5">•</span>
                                    <span>You can log in once your account is approved</span>
                                </li>
                            </ul>
                        </div>

                        {/* Back button */}
                        <div className="flex justify-center">
                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                aria-label="Back to Sign In"
                                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0021b2] text-white hover:bg-[#0020ad] transition-colors"
                            >
                                <IoArrowBackOutline className="w-5 h-5 text-white" />
                            </button>
                        </div>
                    </div>
                </div>

                <Footer />
            </div>
        );
    }

    {/* Form state */}
    return (
        <div className="min-h-screen flex flex-col relative overflow-x-hidden">
            {background}
            <Header />

            <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <h2 className="itext text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white text-center mb-2">
                    Create Account
                </h2>

                <p className="text-base sm:text-lg md:text-xl text-black text-center mb-3">
                    Register to request access
                </p>

                <div className="relative max-w-5xl w-full p-4 sm:p-6 lg:p-8">
                    <form className="space-y-3 sm:space-y-4" onSubmit={onSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    First Name
                                </label>
                                <div className="relative">
                                    <BiUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={form.firstName}
                                        onChange={onChange}
                                        placeholder="John"
                                        className="w-full pl-10 pr-3 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Last Name
                                </label>
                                <div className="relative">
                                    <BiUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={form.lastName}
                                        onChange={onChange}
                                        placeholder="Doe"
                                        className="w-full pl-10 pr-3 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Email & Phone */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <BiEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={onChange}
                                        placeholder="John.Doe@gaurishankar.gov.np"
                                        className="w-full pl-10 pr-3 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <BiPhone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={onChange}
                                        placeholder="9801234567"
                                        className="w-full pl-10 pr-3 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Municipality & Ward */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Municipality
                                </label>
                                <div className="relative">
                                    <BiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type="text"
                                        name="municipality"
                                        value={form.municipality}
                                        tabIndex={-1}
                                        onFocus={(e) => e.target.blur()}
                                        readOnly
                                        className="w-full pl-10 pr-3 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none transition-colors cursor-not-allowed select-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Ward
                                </label>
                                <div className="relative">
                                    <BiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black z-10" />
                                    <select
                                        name="ward"
                                        value={form.ward}
                                        onChange={onChange}
                                        className="w-full pl-10 pr-10 py-2.5 text-base bg-white/50 border border-black text-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors appearance-none cursor-pointer"
                                    >
                                        {WARD_OPTIONS.map((w) => (
                                            <option key={w} value={w} className="bg-[#242424] text-white">
                                                {w}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black">
                                        ▼
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Password & Confirm */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <BiLock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={form.password}
                                        onChange={onChange}
                                        placeholder="Create a strong password"
                                        className="w-full pl-10 pr-11 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#0021b2] transition-colors"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        tabIndex={-1}
                                    >
                                        {showPassword ? (
                                            <FaEye className="w-4 h-4" />
                                        ) : (
                                            <FaEyeSlash className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm sm:text-md font-semibold text-black mb-2">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <BiLock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={form.confirmPassword}
                                        onChange={onChange}
                                        placeholder="Confirm your password"
                                        className="w-full pl-10 pr-11 py-2.5 text-base bg-white/50 border border-black text-black placeholder-black focus:outline-none focus:ring-2 focus:ring-[#0021b2] transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#0021b2] transition-colors"
                                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                        tabIndex={-1}
                                    >
                                        {showConfirmPassword ? (
                                            <FaEyeSlash className="w-4 h-4" />
                                        ) : (
                                            <FaEye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-2 mb-2 font-semibold">
                            <input
                                type="checkbox"
                                name="agree"
                                checked={form.agree}
                                onChange={onChange}
                                className="mt-0.5 h-4 w-4 text-[#0021b2] focus:ring-[#0021b2] focus:ring-offset-0 shrink-0"
                            />
                            <label className="block text-sm sm:text-md text-black leading-snug">
                                I agree to the{' '}
                                <Link to="#" className="text-[#0021b2] hover:underline">
                                    Terms &amp; Conditions
                                </Link>{' '}
                                and{' '}
                                <Link to="#" className="text-[#0021b2] hover:underline">
                                    Privacy Policy
                                </Link>
                            </label>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-center">
                            <button
                                type="submit"
                                disabled={busy}
                                className="flex items-center justify-center gap-2 bg-[#0021b2] text-white px-6 sm:px-8 py-2.5 font-semibold text-base hover:bg-[#0020ad] disabled:opacity-50 transition-colors cursor-pointer"
                            >
                                <span>{busy ? 'Submitting…' : 'Create Account'}</span>
                                <BiArrowFromLeft className="w-5 h-5" />
                            </button>
                        </div>
                    </form>

                    <div className="mt-3 text-center">
                        <p className="text-black text-sm sm:text-md font-semibold">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="text-black font-semibold hover:text-[#0021b2] hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default RegisterPage;