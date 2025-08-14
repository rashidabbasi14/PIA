import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  IdentificationIcon,
  MapPinIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  CameraIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile, changePassword, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    cnic: '',
    dateOfBirth: '',
    address: {
      street: '',
      city: '',
      province: '',
      postalCode: '',
      country: 'Pakistan'
    },
    investmentProfile: {
      riskTolerance: '',
      investmentGoals: [],
      monthlyIncome: '',
      investmentBudget: '',
      investmentExperience: ''
    },
    preferences: {
      currency: 'PKR',
      language: 'en',
      notifications: {
        email: true,
        sms: false,
        push: true
      }
    }
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Load user data when component mounts or user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        cnic: user.cnic || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        address: {
          street: user.address?.street || '',
          city: user.address?.city || '',
          province: user.address?.province || '',
          postalCode: user.address?.postalCode || '',
          country: user.address?.country || 'Pakistan'
        },
        investmentProfile: {
          riskTolerance: user.investmentProfile?.riskTolerance || '',
          investmentGoals: user.investmentProfile?.investmentGoals || [],
          monthlyIncome: user.investmentProfile?.monthlyIncome || '',
          investmentBudget: user.investmentProfile?.investmentBudget || '',
          investmentExperience: user.investmentProfile?.investmentExperience || ''
        },
        preferences: {
          currency: user.preferences?.currency || 'PKR',
          language: user.preferences?.language || 'en',
          notifications: {
            email: user.preferences?.notifications?.email ?? true,
            sms: user.preferences?.notifications?.sms ?? false,
            push: user.preferences?.notifications?.push ?? true
          }
        }
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      if (parent === 'address') {
        setProfileData(prev => ({
          ...prev,
          address: { ...prev.address, [child]: value }
        }));
      } else if (parent === 'investmentProfile') {
        setProfileData(prev => ({
          ...prev,
          investmentProfile: { ...prev.investmentProfile, [child]: value }
        }));
      } else if (parent === 'preferences') {
        setProfileData(prev => ({
          ...prev,
          preferences: { ...prev.preferences, [child]: value }
        }));
      } else if (parent === 'notifications') {
        setProfileData(prev => ({
          ...prev,
          preferences: {
            ...prev.preferences,
            notifications: { ...prev.preferences.notifications, [child]: type === 'checkbox' ? checked : value }
          }
        }));
      }
    } else {
      setProfileData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleInvestmentGoalsChange = (goal) => {
    setProfileData(prev => ({
      ...prev,
      investmentProfile: {
        ...prev.investmentProfile,
        investmentGoals: prev.investmentProfile.investmentGoals.includes(goal)
          ? prev.investmentProfile.investmentGoals.filter(g => g !== goal)
          : [...prev.investmentProfile.investmentGoals, goal]
      }
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await updateProfile(profileData);
      if (result.success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    setLoading(true);
    try {
      const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
      if (result.success) {
        setShowPasswordForm(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (error) {
      console.error('Password change error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      const res = await axios.post('/api/users/upload-profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUser({ ...user, profileImage: res.data.data.profileImage });
      toast.success('Profile image updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    }
  };

  const handleImageRemove = async () => {
    try {
      await axios.delete('/api/users/profile-image');
      setUser({ ...user, profileImage: null });
      toast.success('Profile image removed!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove image');
    }
  };

  const investmentGoalOptions = [
    'Retirement', 'Wealth Building', 'Education', 'House Purchase', 'Emergency Fund', 'Travel', 'Business Investment'
  ];

  const riskToleranceOptions = [
    { value: 'Conservative', label: 'Conservative - Low risk, stable returns' },
    { value: 'Moderate', label: 'Moderate - Balanced risk and return' },
    { value: 'Aggressive', label: 'Aggressive - High risk, high potential returns' }
  ];

  const experienceOptions = [
    { value: 'Beginner', label: 'Beginner - New to investing' },
    { value: 'Intermediate', label: 'Intermediate - Some experience' },
    { value: 'Advanced', label: 'Advanced - Experienced investor' },
    { value: 'Expert', label: 'Expert - Professional level' }
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600">Manage your account information and preferences</p>
        </div>
        <div className="flex space-x-3">
          {!isEditing ? (
            <button onClick={() => setIsEditing(true)} className="btn-primary flex items-center">
              <PencilIcon className="h-5 w-5 mr-2" /> Edit Profile
            </button>
          ) : (
            <div className="flex space-x-2">
              <button onClick={() => setIsEditing(false)} className="btn-outline flex items-center">
                <XMarkIcon className="h-5 w-5 mr-2" /> Cancel
              </button>
              <button onClick={handleProfileSubmit} disabled={loading} className="btn-primary flex items-center">
                <CheckIcon className="h-5 w-5 mr-2" /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="text-center">
              <div className="relative mx-auto h-24 w-24 rounded-full bg-primary-100 flex items-center justify-center mb-4">
                {user.profileImage ? (
                  <img src={user.profileImage} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
                ) : (
                  <UserIcon className="h-12 w-12 text-primary-600" />
                )}
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                <button onClick={() => fileInputRef.current.click()} className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md hover:bg-gray-100">
                  <CameraIcon className="h-5 w-5 text-primary-600" />
                </button>
              </div>
              {user.profileImage && (
                <button onClick={handleImageRemove} className="text-xs text-danger-600 hover:underline mb-2">
                  Remove Photo
                </button>
              )}
              <h3 className="text-lg font-medium text-gray-900">{user.firstName} {user.lastName}</h3>
              <p className="text-gray-500">{user.email}</p>
              <div className="mt-4 flex justify-center">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {user.status || 'Active'}
                </span>
              </div>
            </div>
            
            <div className="mt-6 border-t pt-6">
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">Joined {new Date(user.createdAt).toLocaleDateString('en-PK')}</span>
                </div>
                <div className="flex items-center text-sm">
                  <ChartBarIcon className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">{user.investmentProfile?.investmentExperience || 'Not specified'} Investor</span>
                </div>
                <div className="flex items-center text-sm">
                  <CurrencyDollarIcon className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-gray-600">{user.investmentProfile?.riskTolerance || 'Not specified'} Risk</span>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t pt-6">
              <button onClick={() => setShowPasswordForm(!showPasswordForm)} className="w-full btn-outline">
                Change Password
              </button>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="border-b border-gray-200 pb-4 mb-6">
              <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
            </div>
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><UserIcon className="h-4 w-4 inline mr-1" />First Name</label>
                  <input type="text" name="firstName" value={profileData.firstName} onChange={handleInputChange} disabled={!isEditing} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><UserIcon className="h-4 w-4 inline mr-1" />Last Name</label>
                  <input type="text" name="lastName" value={profileData.lastName} onChange={handleInputChange} disabled={!isEditing} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><EnvelopeIcon className="h-4 w-4 inline mr-1" />Email Address</label>
                  <input type="email" name="email" value={profileData.email} onChange={handleInputChange} disabled={!isEditing} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><PhoneIcon className="h-4 w-4 inline mr-1" />Phone Number</label>
                  <input type="tel" name="phone" value={profileData.phone} onChange={handleInputChange} disabled={!isEditing} className="input-field" placeholder="03001234567" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><IdentificationIcon className="h-4 w-4 inline mr-1" />CNIC</label>
                  <input type="text" name="cnic" value={profileData.cnic} onChange={handleInputChange} disabled={!isEditing} className="input-field" placeholder="12345-1234567-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"><CalendarIcon className="h-4 w-4 inline mr-1" />Date of Birth</label>
                  <input type="date" name="dateOfBirth" value={profileData.dateOfBirth} onChange={handleInputChange} disabled={!isEditing} className="input-field" />
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4"><MapPinIcon className="h-4 w-4 inline mr-1" />Address Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                    <input type="text" name="address.street" value={profileData.address.street} onChange={handleInputChange} disabled={!isEditing} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input type="text" name="address.city" value={profileData.address.city} onChange={handleInputChange} disabled={!isEditing} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                    <select name="address.province" value={profileData.address.province} onChange={handleInputChange} disabled={!isEditing} className="input-field">
                      <option value="">Select Province</option>
                      <option value="Punjab">Punjab</option>
                      <option value="Sindh">Sindh</option>
                      <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                      <option value="Balochistan">Balochistan</option>
                      <option value="Islamabad Capital Territory">Islamabad Capital Territory</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Postal Code</label>
                    <input type="text" name="address.postalCode" value={profileData.address.postalCode} onChange={handleInputChange} disabled={!isEditing} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <input type="text" name="address.country" value={profileData.address.country} onChange={handleInputChange} disabled={!isEditing} className="input-field" readOnly />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4"><ChartBarIcon className="h-4 w-4 inline mr-1" />Investment Profile</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Risk Tolerance</label>
                    <select name="investmentProfile.riskTolerance" value={profileData.investmentProfile.riskTolerance} onChange={handleInputChange} disabled={!isEditing} className="input-field">
                      <option value="">Select Risk Tolerance</option>
                      {riskToleranceOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Investment Experience</label>
                    <select name="investmentProfile.investmentExperience" value={profileData.investmentProfile.investmentExperience} onChange={handleInputChange} disabled={!isEditing} className="input-field">
                      <option value="">Select Experience Level</option>
                      {experienceOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Income (PKR)</label>
                    <input type="number" name="investmentProfile.monthlyIncome" value={profileData.investmentProfile.monthlyIncome} onChange={handleInputChange} disabled={!isEditing} className="input-field" min="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Investment Budget (PKR)</label>
                    <input type="number" name="investmentProfile.investmentBudget" value={profileData.investmentProfile.investmentBudget} onChange={handleInputChange} disabled={!isEditing} className="input-field" min="0" />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Investment Goals</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {investmentGoalOptions.map(goal => (
                      <label key={goal} className="flex items-center">
                        <input type="checkbox" checked={profileData.investmentProfile.investmentGoals.includes(goal)} onChange={() => handleInvestmentGoalsChange(goal)} disabled={!isEditing} className="mr-2" />
                        <span className="text-sm text-gray-700">{goal}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Preferences & Notifications</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Currency</label>
                    <select name="preferences.currency" value={profileData.preferences.currency} onChange={handleInputChange} disabled={!isEditing} className="input-field">
                      <option value="PKR">Pakistani Rupee (PKR)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                    <select name="preferences.language" value={profileData.preferences.language} onChange={handleInputChange} disabled={!isEditing} className="input-field">
                      <option value="en">English</option>
                      <option value="ur">Urdu</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Notification Preferences</label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" name="notifications.email" checked={profileData.preferences.notifications.email} onChange={handleInputChange} disabled={!isEditing} className="mr-3" />
                      <span className="text-sm text-gray-700">Email Notifications</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" name="notifications.sms" checked={profileData.preferences.notifications.sms} onChange={handleInputChange} disabled={!isEditing} className="mr-3" />
                      <span className="text-sm text-gray-700">SMS Notifications</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" name="notifications.push" checked={profileData.preferences.notifications.push} onChange={handleInputChange} disabled={!isEditing} className="mr-3" />
                      <span className="text-sm text-gray-700">Push Notifications</span>
                    </label>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {showPasswordForm && (
            <div className="card">
              <div className="border-b border-gray-200 pb-4 mb-6">
                <h3 className="text-lg font-medium text-gray-900">Change Password</h3>
              </div>
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                  <div className="relative">
                    <input type={showCurrentPassword ? 'text' : 'password'} value={passwordData.currentPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))} className="input-field pr-10" required />
                    <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      {showCurrentPassword ? <EyeSlashIcon className="h-5 w-5 text-gray-400" /> : <EyeIcon className="h-5 w-5 text-gray-400" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                  <div className="relative">
                    <input type={showNewPassword ? 'text' : 'password'} value={passwordData.newPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))} className="input-field pr-10" required minLength="6" />
                    <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      {showNewPassword ? <EyeSlashIcon className="h-5 w-5 text-gray-400" /> : <EyeIcon className="h-5 w-5 text-gray-400" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                  <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))} className="input-field" required minLength="6" />
                </div>
                <div className="flex justify-end space-x-3">
                  <button type="button" onClick={() => setShowPasswordForm(false)} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Changing...' : 'Change Password'}</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;