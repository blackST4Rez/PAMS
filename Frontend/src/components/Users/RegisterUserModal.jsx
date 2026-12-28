import { useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { IoCloseCircleSharp } from 'react-icons/io5';
import { useAuth } from '../Context/AuthContext';

{/* Role options */}
const ROLE_OPTIONS = [
    { code: 'SYS_ADMIN', label: 'System Admin' },
    { code: 'ASSET_MANAGER', label: 'Asset Manager' },
    { code: 'FINANCE_OFFICER', label: 'Finance Officer' },
    { code: 'FIELD_OFFICER', label: 'Field Officer' },
    { code: 'AUDITOR', label: 'Auditor' },
    { code: 'PUBLIC_USER', label: 'Public User' },
];

{/* Ward options */}
const WARD_OPTIONS = [
    'Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5',
    'Ward 6', 'Ward 7', 'Ward 8', 'Ward 9',
];

const MUNICIPALITY = 'Gaurishankar Rural Municipality';

const buildInitialForm = () => ({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    municipality: MUNICIPALITY,
    ward: 'Ward 3',
});

const RegisterUserModal = ({ onClose }) => {
    const { addUser } = useAuth();
    const [form, setForm] = useState(buildInitialForm);
    const [role, setRole] = useState('PUBLIC_USER');
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const onChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();

        if (!form.firstName.trim() || !form.lastName.trim()) {
            toast.error('First and last name are required');
            return;
        }
        if (!form.username.trim()) {
            toast.error('Username is required');
            return;
        }
        if (!form.email.trim()) {
            toast.error('Email is required');
            return;
        }
        if (form.password.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }
        if (form.password !== form.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setBusy(true);
        try {
            addUser({
                username: form.username.trim(),
                fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
                email: form.email.trim(),
                phone: form.phone.trim(),
                password: form.password,
                municipality: form.municipality,
                ward: form.ward,
                role,
            });
            toast.success('User registered successfully');
            onClose();
        } catch (err) {
            toast.error(err.message);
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
                        <h2 className="text-2xl font-semibold text-black">Register New User</h2>
                        <p className="text-base text-black/70 mt-0.5">
                            Fill in the user details below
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

                {/* Body */}
                <div className="overflow-y-auto hide-scrollbar">
                    <form onSubmit={onSubmit} id="register-user-form" className="px-6 sm:px-8 py-6 space-y-8">
                        {/* Section 1 — Basic Details */}
                        <section>
                            <SectionHeading>Basic Details</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field
                                    label="First Name"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={onChange}
                                    placeholder="John"
                                    required
                                />
                                <Field
                                    label="Last Name"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={onChange}
                                    placeholder="Doe"
                                    required
                                />
                                <Field
                                    label="Username"
                                    name="username"
                                    value={form.username}
                                    onChange={onChange}
                                    placeholder="john.doe"
                                    required
                                />
                                <Field
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={onChange}
                                    placeholder="John.Doe@gaurishankar.gov.np"
                                    required
                                />
                            </div>
                        </section>

                        <div className="h-px bg-black/15" />

                        {/* Section 2 — Contact & Location */}
                        <section>
                            <SectionHeading>Contact &amp; Location</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field
                                    label="Phone"
                                    name="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={onChange}
                                    placeholder="9801234567"
                                />
                                <div>
                                    <label className="block text-base font-medium text-black mb-1.5">
                                        Ward
                                    </label>
                                    <select
                                        name="ward"
                                        value={form.ward}
                                        onChange={onChange}
                                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                                    >
                                        {WARD_OPTIONS.map((w) => (
                                            <option key={w} value={w} className="bg-white text-black">
                                                {w}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-base font-medium text-black mb-1.5">
                                        Municipality
                                    </label>
                                    <input
                                        type="text"
                                        value={form.municipality}
                                        disabled
                                        className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none disabled:opacity-100"
                                    />
                                </div>
                            </div>
                        </section>

                        <div className="h-px bg-black/15" />

                        {/* Section 3 — Account & Access */}
                        <section>
                            <SectionHeading>Account &amp; Access</SectionHeading>
                            <div>
                                <label className="block text-base font-medium text-black mb-1.5">
                                    Role
                                </label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] appearance-none cursor-pointer"
                                >
                                    {ROLE_OPTIONS.map((opt) => (
                                        <option key={opt.code} value={opt.code} className="bg-white text-black">
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </section>

                        <div className="h-px bg-black/15" />

                        {/* Section 4 — Security */}
                        <section>
                            <SectionHeading>Security</SectionHeading>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <PasswordField
                                    label="Password"
                                    name="password"
                                    value={form.password}
                                    onChange={onChange}
                                    placeholder="Create a strong password"
                                    required
                                    visible={showPassword}
                                    onToggle={() => setShowPassword((v) => !v)}
                                />
                                <PasswordField
                                    label="Confirm Password"
                                    name="confirmPassword"
                                    value={form.confirmPassword}
                                    onChange={onChange}
                                    placeholder="Confirm your password"
                                    required
                                    visible={showConfirmPassword}
                                    onToggle={() => setShowConfirmPassword((v) => !v)}
                                />
                            </div>
                        </section>

                        {/* Info note */}
                        <div className="border-l-[6px] border-l-[#0021b2] bg-black/5 px-4 py-3">
                            <p className="text-base text-black leading-relaxed">
                                Newly registered users are activated immediately and can
                                sign in with the credentials set here.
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
                        form="register-user-form"
                        disabled={busy}
                        className="px-5 py-2.5 bg-[#0021b2] text-white text-base font-medium hover:bg-[#0020ad] disabled:opacity-50 transition-colors"
                    >
                        {busy ? 'Creating…' : 'Create User'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

{/* Section heading */}
const SectionHeading = ({ children }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="w-1 h-5 bg-[#0021b2]" />
        <h3 className="text-base font-semibold text-black uppercase tracking-wider">
            {children}
        </h3>
    </div>
);

{/* Reusable text field */}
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

{/* Password field with show/hide toggle */}
const PasswordField = ({ label, visible, onToggle, ...props }) => (
    <div>
        <label className="block text-base font-medium text-black mb-1.5">
            {label}
        </label>
        <div className="relative">
            <input
                {...props}
                type={visible ? 'text' : 'password'}
                className="w-full px-3 pr-11 py-2.5 bg-white border border-black text-black placeholder-black/60 text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2]"
            />
            <button
                type="button"
                onClick={onToggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#0021b2] transition-colors"
                aria-label={visible ? 'Hide password' : 'Show password'}
                tabIndex={-1}
            >
                {visible ? (
                    <FaEye className="w-5 h-5" />
                ) : (
                    <FaEyeSlash className="w-5 h-5" />
                )}
            </button>
        </div>
    </div>
);

export default RegisterUserModal;