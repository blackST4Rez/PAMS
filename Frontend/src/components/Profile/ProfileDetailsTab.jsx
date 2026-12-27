import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../Context/AuthContext';

const PROFILE_FIELDS = [
    { name: 'fullName',     label: 'Full Name',    type: 'text',  fallback: '', disabled: true },
    { name: 'username',     label: 'Username',     type: 'text',  fallback: '', disabled: true },
    { name: 'email',        label: 'Email',        type: 'email', fallback: '', disabled: true },
    { name: 'phone',        label: 'Phone',        type: 'tel',   fallback: '+977-98XXXXXXXX' },
    { name: 'municipality', label: 'Municipality', type: 'text',  fallback: 'Gaurishankar Rural Municipality', disabled: true },
    { name: 'ward',         label: 'Ward',         type: 'text',  fallback: 'Ward 3' },
];

const buildFormFromSchema = (fields, user) => {
    const form = {};
    for (const f of fields) form[f.name] = user?.[f.name] ?? f.fallback;
    return form;
};

const ProfileDetailsTab = () => {
    const { user, updateProfile } = useAuth();
    const [form, setForm] = useState(() => buildFormFromSchema(PROFILE_FIELDS, user));

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = (e) => {
        e.preventDefault();
        updateProfile(form);
        toast.success('Profile updated successfully');
    };

    return (
        <div className="bg-white">
            <div className="border-l-5 border-l-[#0021b2] pl-4 mb-4">
                <h2 className="text-xl font-semibold text-black">Personal Information</h2>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {PROFILE_FIELDS.map((field) => (
                        <Field
                            key={field.name}
                            label={field.label}
                            name={field.name}
                            type={field.type}
                            value={form[field.name] ?? ''}
                            onChange={onChange}
                            disabled={field.disabled}
                        />
                    ))}
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#0021b2] text-white text-base font-medium hover:bg-[#0020ad] transition-colors"
                    >
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
};

const Field = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-black mb-1.5 uppercase tracking-wider">
            {label}
        </label>
        <input
            {...props}
            className="w-full px-3 py-2.5 bg-white border border-black text-black text-base focus:outline-none focus:ring-2 focus:ring-[#0021b2] disabled:opacity-100"
        />
    </div>
);

export default ProfileDetailsTab;