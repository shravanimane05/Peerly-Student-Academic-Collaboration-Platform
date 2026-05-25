import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Edit3, Save, X, User, Mail, Hash, Phone, BookOpen, Calendar, Users } from 'lucide-react';
import API from '../api/axios';

const InfoCard = ({ icon: Icon, label, value, color = 'indigo' }) => (
  <motion.div
    whileHover={{ scale: 1.01, boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}
    className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-indigo-100 transition-all"
  >
    <div className={`bg-${color}-100 p-2.5 rounded-xl flex-shrink-0`}>
      <Icon className={`h-5 w-5 text-${color}-600`} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-gray-800 truncate">
        {value || <span className="text-gray-300 font-normal italic">Not set</span>}
      </p>
    </div>
  </motion.div>
);

const Field = ({ label, name, value, onChange, type = 'text', disabled, children }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
    {children ? (
      React.cloneElement(children, { disabled })
    ) : (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-50 disabled:text-gray-500 transition-all"
      />
    )}
  </div>
);

const Profile = () => {
  const { user, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [success, setSuccess]     = useState('');
  const [error, setError]         = useState('');
  const [profileData, setProfileData] = useState(user);

  // Fetch fresh profile from backend on mount
  useEffect(() => {
    API.get('/users/profile')
      .then(res => {
        setProfileData(res.data);
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      })
      .catch(() => setProfileData(user));
  }, []);

  const [formData, setFormData] = useState({
    name:       user?.name       || '',
    phone:      user?.phone      || '',
    prn:        user?.prn        || '',
    department: user?.department || '',
    year:       user?.year       || '',
    batch:      user?.batch      || '',
  });

  // Sync formData when profileData is fetched from backend
  useEffect(() => {
    if (profileData) {
      setFormData({
        name:       profileData.name       || '',
        phone:      profileData.phone      || '',
        prn:        profileData.prn        || '',
        department: profileData.department || '',
        year:       profileData.year       || '',
        batch:      profileData.batch      || '',
      });
    }
  }, [profileData]);

  const display = profileData;

  const initials = display?.name
    ? display.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return setError('Name is required');
    if (formData.phone && !/^\d{10}$/.test(formData.phone))
      return setError('Phone must be exactly 10 digits');

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await API.put('/users/profile', formData);
      const updated = res.data.user;
      setProfileData(updated);
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name:       profileData?.name       || '',
      phone:      profileData?.phone      || '',
      prn:        profileData?.prn        || '',
      department: profileData?.department || '',
      year:       profileData?.year       || '',
      batch:      profileData?.batch      || '',
    });
    setError('');
    setIsEditing(false);
  };

  if (!profileData) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header card */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-indigo-600 to-cyan-500" />
        <div className="px-8 pb-8">
          <div className="flex items-end justify-between -mt-12 mb-6">
            <div className="h-24 w-24 rounded-2xl bg-indigo-600 border-4 border-white shadow-lg flex items-center justify-center">
              <span className="text-white text-2xl font-bold">{initials}</span>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-semibold text-sm hover:bg-indigo-100 transition-all"
              >
                <Edit3 className="h-4 w-4" /> Edit Profile
              </button>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{display.name}</h1>
          <p className="text-gray-500 text-sm mt-1 capitalize">{display.role} · {display.email}</p>
        </div>
      </div>

      {/* Feedback messages */}
      {success && (
        <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl text-sm font-medium border border-green-100">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">
          {error}
        </div>
      )}

      {/* Info / Edit card */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
        {!isEditing ? (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-5">Profile Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoCard icon={User}     label="Full Name"   value={display.name}       color="indigo" />
              <InfoCard icon={Mail}     label="Email"       value={display.email}      color="blue" />
              <InfoCard icon={Hash}     label="PRN"         value={display.prn}        color="violet" />
              <InfoCard icon={Phone}    label="Phone"       value={display.phone}      color="green" />
              <InfoCard icon={BookOpen} label="Department"  value={display.department} color="orange" />
              <InfoCard icon={Calendar} label="Year"        value={display.year}       color="pink" />
              <InfoCard icon={Users}    label="Batch"       value={display.batch}      color="cyan" />
              <InfoCard icon={User}     label="Role"        value={display.role}       color="indigo" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Edit Profile</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Full Name" name="name" value={formData.name} onChange={handleChange} />
              <Field label="Phone" name="phone" value={formData.phone} onChange={handleChange} type="tel" />
              <Field label="PRN" name="prn" value={formData.prn} onChange={handleChange} />
              <Field label="Department" name="department" value={formData.department} onChange={handleChange}>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">Select Department</option>
                  {['Computer Engineering', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'AIDS', 'AIML'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <Field label="Year" name="year" value={formData.year} onChange={handleChange}>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">Select Year</option>
                  {['1st Year', '2nd Year', '3rd Year', '4th Year'].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </Field>
              <Field label="Batch (e.g. 2023–2027)" name="batch" value={formData.batch} onChange={handleChange} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 px-5 py-2 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-all"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
