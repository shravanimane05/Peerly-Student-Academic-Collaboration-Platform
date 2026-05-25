import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Hash, Phone, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', prn: '', phone: '', password: '',
  });
  const [errors, setErrors]   = useState({});
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (!/^[a-zA-Z0-9]+$/.test(formData.prn))  e.prn   = 'PRN must contain only letters and numbers.';
    if (!/^\d{10}$/.test(formData.phone))        e.phone = 'Phone must be exactly 10 digits.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ ...formData, role: 'student' });
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Email might already be taken.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Full Name',    name: 'name',     type: 'text',     icon: User,  placeholder: 'John Doe' },
    { label: 'Email',        name: 'email',    type: 'email',    icon: Mail,  placeholder: 'you@college.edu' },
    { label: 'PRN Number',   name: 'prn',      type: 'text',     icon: Hash,  placeholder: 'e.g. 22CS045 or ABC123' },
    { label: 'Phone Number', name: 'phone',    type: 'tel',      icon: Phone, placeholder: '10-digit number', maxLength: 10 },
    { label: 'Password',     name: 'password', type: 'password', icon: Lock,  placeholder: '••••••••' },
  ];

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
        <p className="text-sm text-gray-500 mt-1">Join the Peerly student community</p>
      </div>

      {success && (
        <div className="mb-4 bg-green-50 text-green-700 text-sm px-4 py-3 rounded-lg border border-green-100">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map(({ label, name, type, icon: Icon, placeholder, maxLength }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
            <div className="relative">
              <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={type}
                name={name}
                required
                value={formData[name]}
                onChange={handleChange}
                placeholder={placeholder}
                maxLength={maxLength}
                className={`w-full pl-10 pr-4 py-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 ${
                  errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-300'
                }`}
              />
            </div>
            {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-5">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
