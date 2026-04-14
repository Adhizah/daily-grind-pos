import React, { useState, useEffect } from 'react';
import { X, User, Shield, Mail, Phone, Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { User as UserType } from '../types';
import { api } from '../services/api';

interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editUser?: UserType | null;
}

const UserForm: React.FC<UserFormProps> = ({ isOpen, onClose, onSave, editUser }) => {
  const [formData, setFormData] = useState<Partial<UserType & { password?: string }>>({
    username: '',
    full_name: '',
    email: '',
    phone: '',
    role: 'Cashier',
    is_active: 1,
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editUser) {
      setFormData({
        ...editUser,
        password: '' // Don't pre-fill password
      });
    } else {
      setFormData({
        username: '',
        full_name: '',
        email: '',
        phone: '',
        role: 'Cashier',
        is_active: 1,
        password: ''
      });
    }
    setError('');
  }, [editUser, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.username || formData.username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (!editUser && (!formData.password || formData.password.length < 6)) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (editUser && formData.password && formData.password.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (editUser) {
        await api.updateUser(editUser.user_id, formData);
      } else {
        await api.addUser(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl animate-scaleIn border border-gray-100 flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-[#553722]">
              {editUser ? 'Edit User' : 'Create New User'}
            </h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
              {editUser ? `Updating access for ${editUser.username}` : 'Grant system access to a new team member'}
            </p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white text-gray-400 rounded-full hover:bg-gray-100 transition-all shadow-sm border border-gray-100 active:scale-90">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 scrollbar-hide">
          {error && (
            <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 flex gap-3 items-center">
              <AlertCircle size={20} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form id="userForm" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    value={formData.full_name}
                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="e.g. Ama Serwaa"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Username *</label>
                <input 
                  required 
                  type="text" 
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                  placeholder="ama_s"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Role</label>
                <select 
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as any})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700 appearance-none"
                >
                  <option value="Cashier">Cashier</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">
                  {editUser ? 'New Password (leave blank to keep current)' : 'Password *'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-12 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="Min 6 characters"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#6F4E37]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="ama@dailygrind.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="0XXXXXXXXX"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-2xl">
               <input 
                 type="checkbox" 
                 id="is_active" 
                 checked={formData.is_active === 1} 
                 onChange={e => setFormData({...formData, is_active: e.target.checked ? 1 : 0})}
                 className="w-5 h-5 accent-[#6F4E37] rounded" 
               />
               <label htmlFor="is_active" className="font-black text-[#553722] text-sm cursor-pointer">Account Active</label>
            </div>
          </form>
        </div>

        <div className="p-8 border-t border-gray-100 flex gap-4 flex-shrink-0 bg-gray-50/50">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 py-4 rounded-[20px] bg-white border border-gray-200 text-gray-600 font-black hover:bg-gray-50 transition-all text-sm shadow-sm active:scale-95"
          >
            Cancel
          </button>
          <button 
            form="userForm"
            type="submit" 
            disabled={loading}
            className="flex-2 px-12 py-4 rounded-[20px] bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : <CheckCircle2 size={18} />}
            {editUser ? 'Update User' : 'Create User'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserForm;
