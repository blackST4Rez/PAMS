import { useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { FaTimes, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';

/*
  Field schema — placeholder text matches the RegisterPage form.
*/
const TEXT_FIELDS = [
    { name: 'firstName',       label: 'First Name',        type: 'text',     fallback: '', required: true,  placeholder: 'John' },
    { name: 'lastName',        label: 'Last Name',         type: 'text',     fallback: '', required: true,  placeholder: 'Doe' },
    { name: 'username',        label: 'Username',          type: 'text',     fallback: '', required: true,  placeholder: 'john.doe' },
    { name: 'email',           label: 'Email',             type: 'email',    fallback: '', required: true,  placeholder: 'John.Doe@gaurishankar.gov.np' },
    { name: 'phone',           label: 'Phone',             type: 'tel',      fallback: '', placeholder: '9801234567' },
    { name: 'password',        label: 'Password',          type: 'password', fallback: '', required: true,  placeholder: 'Create a strong password' },
    { name: 'confirmPassword', label: 'Confirm Password',  type: 'password', fallback: '', required: true,  placeholder: 'Confirm your password' },
];

const ROLE_OPTIONS = [
    { code: 'SYS_ADMIN', label: 'System Admin' },
    { code: 'ASSET_MANAGER', label: 'Asset Manager' },
    { code: 'FINANCE_OFFICER', label: 'Finance Officer' },
    { code: 'FIELD_OFFICER', label: 'Field Officer' },
    { code: 'AUDITOR', label: 'Auditor' },
    { code: 'PUBLIC_USER', label: 'Public User' },
];

const WARD_OPTIONS = [
    'Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5',
    'Ward 6', 'Ward 7', 'Ward 8', 'Ward 9',
];

const MUNICIPALITY = 'Gaurishankar Rural Municipality';

const buildInitialForm = () => {
    const form = {};
    for (const f of TEXT_FIELDS) form[f.name] = f.fallback;
    form.municipality = MUNICIPALITY;
    form.ward = 'Ward 3';
    return form;
};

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

        for (const field of TEXT_FIELDS) {
            if (field.required && !form[field.name]?.trim()) {
                toast.error(`${field.label} is required`);
                return;
            }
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
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div
                className="bg-white border border-black w-full max-w-2xl overflow-hidden rounded-4xl"
                style={{
                    maxHeight: '90vh',
                    display: 'grid',
                    gridTemplateRows: 'auto 1fr auto',
                }}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-black flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-black">Register New User</h2>
                    <button
                        onClick={onClose}
                        className="text-red-600 text-xl leading-none"
                        aria-label="Close"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                {/* Form — scrollable middle */}
                <div className="overflow-y-auto hide-scrollbar">
                    <form onSubmit={onSubmit} id="register-user-form" className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {TEXT_FIELDS.map((field) => {
                                if (field.name === 'password') {
                                    return (
                                        <PasswordField
                                            key={field.name}
                                            label={field.label}
                                            name="password"
                                            value={form.password}
                                            onChange={onChange}
                                            required={field.required}
                                            placeholder={field.placeholder}
                                            visible={showPassword}
                                            onToggle={() => setShowPassword((v) => !v)}
                                        />
                                    );
                                }
                                if (field.name === 'confirmPassword') {
                                    return (
                                        <PasswordField
                                            key={field.name}
                                            label={field.label}
                                            name="confirmPassword"
                                            value={form.confirmPassword}
                                            onChange={onChange}
                                            required={field.required}
                                            placeholder={field.placeholder}
                                            visible={showConfirmPassword}
                                            onToggle={() => setShowConfirmPassword((v) => !v)}
                                        />
                                    );
                                }
                                return (
                                    <Field
                                        key={field.name}
                                        label={field.label}
                                        name={field.name}
                                        type={field.type}
                                        value={form[field.name]}
                                        onChange={onChange}
                                        required={field.required}
                                        placeholder={field.placeholder}
                                    />
                                );
                            })}

                            {/* Municipality — read-only */}
                            <div>
                                <label className="block text-xs font-medium text-black mb-1.5 uppercase tracking-wider">
                                    Municipality
                                </label>
                                <input
                                    type="text"
                                    value={form.municipality}
                                    disabled
                                    className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none disabled:opacity-100"
                                />
                            </div>

                            {/* Ward — dropdown */}
                            <div>
                                <label className="block text-xs font-medium text-black mb-1.5 uppercase tracking-wider">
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

                            {/* Role — dropdown */}
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-black mb-1.5 uppercase tracking-wider">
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
                        </div>
                    </form>
                </div>

                <div className="px-6 py-4 border-t border-black flex justify-end gap-3 bg-white">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 text-black font-medium hover:bg-black/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="register-user-form"
                        disabled={busy}
                        className="px-5 py-2.5 bg-[#0021b2] text-white font-medium hover:bg-[#0020ad] disabled:opacity-50 transition-colors"
                    >
                        {busy ? 'Creating…' : 'Create User'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

/* Reusable field */
const Field = ({ label, ...props }) => (
    <div>
        <label className="block text-xs font-medium text-black mb-1.5 uppercase tracking-wider">
            {label}
        </label>
        <input
            {...props}
            className="w-full px-3 py-2.5 bg-white border border-black text-black placeholder-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2]"
        />
    </div>
);

const PasswordField = ({
    label,
    visible,
    onToggle,
    ...props
}) => (
    <div>
        <label className="block text-xs font-medium text-black mb-1.5 uppercase tracking-wider">
            {label}
        </label>
        <div className="relative">
            <input
                {...props}
                type={visible ? 'text' : 'password'}
                className="w-full pl-3 pr-11 py-2.5 bg-white border border-black text-black placeholder-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2]"
            />
            <button
                type="button"
                onClick={onToggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#0021b2] transition-colors"
                aria-label={visible ? 'Hide password' : 'Show password'}
                tabIndex={-1}
            >
                {visible ? (
                    <FaEye className="w-4 h-4" />
                ) : (
                    <FaEyeSlash className="w-4 h-4" />
                )}
            </button>
        </div>
    </div>
);

export default RegisterUserModal;