import React, { useState, useEffect } from 'react';
import { X, User, Phone, Mail, MapPin, Calendar, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { Customer } from '../types';

interface CustomerFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customer?: Customer | null;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ isOpen, onClose, onSave, customer }) => {
  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    email: '',
    address: '',
    birthday: '',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setFormData(customer);
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        birthday: '',
        notes: ''
      });
    }
    setError('');
  }, [customer, isOpen]);

  if (!isOpen) return null;

  const validatePhone = (phone: string) => {
    return /^0\d{9}$/.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name?.trim()) {
      setError('Full Name is required');
      return;
    }

    if (!formData.phone || !validatePhone(formData.phone)) {
      setError('Enter valid Ghana phone number (10 digits starting with 0)');
      return;
    }

    try {
      setLoading(true);
      let res;
      if (customer?.customer_id) {
        res = await api.updateCustomer(customer.customer_id, formData);
        if (res.success) {
          onSave({ ...customer, ...formData } as Customer);
          onClose();
        }
      } else {
        res = await api.addCustomer(formData);
        if (res.success) {
          onSave({ ...formData, customer_id: res.customer_id, loyalty_points: 0 } as Customer);
          onClose();
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save customer. Phone or Email might be already registered.');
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
              {customer ? 'Edit Customer' : 'Register New Customer'}
            </h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
              {customer ? 'Update details for your loyal customer' : 'Add a new member to the loyalty program'}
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

          <form id="customerForm" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    required 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="e.g. John Doe"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Phone Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      required 
                      type="tel" 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                      className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                      placeholder="024XXXXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Email (Optional)</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="Accra, Ghana"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Birthday</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="date" 
                      value={formData.birthday}
                      onChange={e => setFormData({...formData, birthday: e.target.value})}
                      className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    />
                  </div>
                </div>
                <div className="flex items-center pt-6">
                   <div className="bg-orange-50 rounded-2xl p-3 border border-orange-100 flex gap-2">
                      <Info size={14} className="text-orange-500 mt-0.5" />
                      <p className="text-[9px] font-bold text-orange-700 leading-tight">Customers earn 1 point per GH₵ 1 spent automatically.</p>
                   </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Notes</label>
                <textarea 
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  rows={2}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-sm resize-none text-gray-600"
                  placeholder="Preferences, allergies, or other info..."
                />
              </div>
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
            form="customerForm"
            type="submit" 
            disabled={loading}
            className="flex-2 px-12 py-4 rounded-[20px] bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : <CheckCircle2 size={18} />}
            {customer ? 'Update Profile' : 'Register Customer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerForm;
