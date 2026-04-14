import React, { useState, useEffect } from 'react';
import { Search, UserPlus, User, Check, X, Phone, Star } from 'lucide-react';
import { api } from '../services/api';
import { Customer } from '../types';
import CustomerForm from './CustomerForm';

interface CustomerSelectionProps {
  onSelectCustomer: (customer: Customer | null) => void;
  selectedCustomer: Customer | null;
}

const CustomerSelection: React.FC<CustomerSelectionProps> = ({ onSelectCustomer, selectedCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Customer[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim().length >= 2) {
        searchCustomers();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const searchCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomers({ search: searchTerm });
      setResults(data);
      setShowDropdown(true);
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (customer: Customer) => {
    onSelectCustomer(customer);
    setSearchTerm('');
    setShowDropdown(false);
  };

  const handleSaveNew = (customer: Customer) => {
    onSelectCustomer(customer);
    setIsFormOpen(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex-shrink-0">
      <CustomerForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSaveNew} 
      />

      <div className="flex justify-between items-center mb-3">
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</label>
        {!selectedCustomer && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="text-[10px] font-black text-[#6F4E37] flex items-center gap-1 hover:underline uppercase tracking-tight"
          >
            <UserPlus size={12} /> New Customer
          </button>
        )}
      </div>

      {!selectedCustomer ? (
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search Name or Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => searchTerm.length >= 2 && setShowDropdown(true)}
              className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold text-[#553722] focus:border-[#6F4E37] outline-none transition-all"
            />
            {loading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-[#6F4E37] border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          {showDropdown && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 max-h-60 overflow-y-auto scrollbar-hide py-2 animate-fadeIn">
              {results.map((c) => (
                <button
                  key={c.customer_id}
                  onClick={() => handleSelect(c)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                >
                  <div className="text-left">
                    <p className="text-xs font-black text-[#553722]">{c.name}</p>
                    <p className="text-[10px] font-bold text-gray-400">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-orange-50 px-2 py-1 rounded-lg">
                    <Star size={10} className="text-orange-500 fill-orange-500" />
                    <span className="text-[10px] font-black text-orange-600">{c.loyalty_points}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {showDropdown && searchTerm.length >= 2 && results.length === 0 && !loading && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-4 text-center animate-fadeIn">
               <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">No customer found</p>
               <button 
                 onClick={() => { setIsFormOpen(true); setShowDropdown(false); }}
                 className="text-xs font-black text-[#6F4E37] hover:underline"
               >
                 Register "{searchTerm}"?
               </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-3 rounded-2xl border border-gray-200 flex items-center justify-between animate-scaleIn">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <User size={18} />
            </div>
            <div>
              <p className="text-xs font-black text-[#553722]">{selectedCustomer.name}</p>
              <div className="flex items-center gap-2">
                <p className="text-[9px] font-bold text-gray-400">{selectedCustomer.phone}</p>
                <span className="text-[9px] font-black text-orange-500 flex items-center gap-0.5">
                  <Star size={8} className="fill-orange-500" /> {selectedCustomer.loyalty_points} pts
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => onSelectCustomer(null)}
            className="p-1.5 hover:bg-red-50 text-gray-300 hover:text-red-500 rounded-lg transition-all"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerSelection;
