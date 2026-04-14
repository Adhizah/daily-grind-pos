import React, { useState, useEffect } from 'react';
import { X, Tag, Calendar, ShoppingBag, Users, Info, AlertCircle, CheckCircle2, Package } from 'lucide-react';
import { api } from '../services/api';
import { Product } from '../types';

interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editPromo?: any | null;
}

const PromotionModal: React.FC<PromotionModalProps> = ({ isOpen, onClose, onSave, editPromo }) => {
  const [formData, setFormData] = useState<any>({
    name: '',
    description: '',
    code: '',
    discount_type: 'Percentage',
    discount_value: 0,
    buy_qty: 1,
    get_qty: 1,
    min_purchase: 0,
    eligibility: 'All',
    applicable_items: [],
    applicable_type: 'All',
    auto_apply: 0,
    start_date: '',
    end_date: '',
    usage_limit: 0,
    is_active: 1
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products');
    }
  };

  useEffect(() => {
    if (editPromo) {
      setFormData({
        ...editPromo,
        applicable_items: typeof editPromo.applicable_items === 'string' ? JSON.parse(editPromo.applicable_items) : (editPromo.applicable_items || [])
      });
    } else {
      setFormData({
        name: '',
        description: '',
        code: `PROMO${Math.floor(1000 + Math.random() * 9000)}`,
        discount_type: 'Percentage',
        discount_value: 0,
        buy_qty: 1,
        get_qty: 1,
        min_purchase: 0,
        eligibility: 'All',
        applicable_items: [],
        applicable_type: 'All',
        auto_apply: 0,
        start_date: new Date().toISOString().slice(0, 16),
        end_date: '',
        usage_limit: 0,
        is_active: 1
      });
    }
    setError('');
  }, [editPromo, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.code) {
      setError('Name and Code are required');
      return;
    }

    setLoading(true);
    try {
      if (editPromo) {
        await api.updatePromotion(editPromo.promo_id, formData);
      } else {
        await api.createPromotion(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save promotion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl animate-scaleIn border border-gray-100 flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-[#553722]">
              {editPromo ? 'Edit Promotion' : 'Create Promotion'}
            </h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
              {editPromo ? `Updating: ${editPromo.name}` : 'Setup marketing campaign details'}
            </p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white text-gray-400 rounded-full hover:bg-gray-100 transition-all shadow-sm">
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

          <form id="promoForm" onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Campaign Name *</label>
                <input 
                  required 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                  placeholder="e.g. Summer Coffee Fest"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Promo Code *</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    required 
                    type="text" 
                    value={formData.code}
                    onChange={e => setFormData({...formData, code: e.target.value.toUpperCase().replace(/\s+/g, '')})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="SUMMER20"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Discount Type</label>
                <select 
                  value={formData.discount_type}
                  onChange={e => setFormData({...formData, discount_type: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                >
                  <option value="Percentage">Percentage (%)</option>
                  <option value="Fixed">Fixed Amount (GH₵)</option>
                  <option value="BuyXGetY">Buy X Get Y Free</option>
                </select>
              </div>

              {formData.discount_type === 'BuyXGetY' ? (
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Buy Qty (X)</label>
                    <input type="number" min="1" value={formData.buy_qty} onChange={e => setFormData({...formData, buy_qty: parseInt(e.target.value)})} className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Get Free (Y)</label>
                    <input type="number" min="1" value={formData.get_qty} onChange={e => setFormData({...formData, get_qty: parseInt(e.target.value)})} className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700" />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Discount Value ({formData.discount_type === 'Percentage' ? '%' : 'GH₵'})</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={formData.discount_value}
                    onChange={e => setFormData({...formData, discount_value: parseFloat(e.target.value)})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Min Purchase (GH₵)</label>
                <input 
                  type="number" 
                  value={formData.min_purchase}
                  onChange={e => setFormData({...formData, min_purchase: parseFloat(e.target.value)})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Eligibility</label>
                <select 
                  value={formData.eligibility}
                  onChange={e => setFormData({...formData, eligibility: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                >
                  <option value="All">All Customers</option>
                  <option value="Loyalty Members">Loyalty Members Only</option>
                  <option value="New">New Customers Only</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Apply To</label>
                <select 
                  value={formData.applicable_type || 'All'}
                  onChange={e => setFormData({...formData, applicable_type: e.target.value, applicable_items: []})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                >
                  <option value="All">All Items</option>
                  <option value="Category">Specific Category</option>
                  <option value="Product">Specific Product</option>
                </select>
              </div>

              {formData.applicable_type !== 'All' && (
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">
                    Select {formData.applicable_type}
                  </label>
                  <select 
                    value={formData.applicable_items[0] || ''}
                    onChange={e => setFormData({...formData, applicable_items: [e.target.value]})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                  >
                    <option value="">Choose {formData.applicable_type}...</option>
                    {formData.applicable_type === 'Category' ? (
                      ['Hot Coffee', 'Iced Coffee', 'Frappes', 'Pastries', 'Specialty', 'Other'].map(c => <option key={c} value={c}>{c}</option>)
                    ) : (
                      products.map(p => <option key={p.product_id} value={p.product_id}>{p.name}</option>)
                    )}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-2xl md:col-span-2 border border-gray-100/50">
                 <input 
                   type="checkbox" 
                   id="auto_apply" 
                   checked={formData.auto_apply === 1} 
                   onChange={e => setFormData({...formData, auto_apply: e.target.checked ? 1 : 0})}
                   className="w-5 h-5 accent-[#6F4E37] rounded" 
                 />
                 <div>
                    <label htmlFor="auto_apply" className="font-black text-[#553722] text-sm cursor-pointer">Auto-apply at checkout</label>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">Apply automatically when criteria are met</p>
                 </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Usage Limit (0 = Unlimited)</label>
                <input 
                  type="number" 
                  value={formData.usage_limit}
                  onChange={e => setFormData({...formData, usage_limit: parseInt(e.target.value)})}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:col-span-2">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Start Date</label>
                  <input 
                    type="datetime-local" 
                    value={formData.start_date}
                    onChange={e => setFormData({...formData, start_date: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">End Date</label>
                  <input 
                    type="datetime-local" 
                    value={formData.end_date}
                    onChange={e => setFormData({...formData, end_date: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700 text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Description</label>
              <textarea 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                rows={2}
                className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-sm resize-none text-gray-600"
                placeholder="Marketing description or internal notes..."
              />
            </div>
          </form>
        </div>

        <div className="p-8 border-t border-gray-100 flex gap-4 bg-gray-50/50">
          <button type="button" onClick={onClose} className="flex-1 py-4 rounded-[20px] bg-white border border-gray-200 text-gray-600 font-black hover:bg-gray-50 transition-all text-sm shadow-sm active:scale-95">
            Cancel
          </button>
          <button 
            form="promoForm"
            type="submit" 
            disabled={loading}
            className="flex-2 px-12 py-4 rounded-[20px] bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle2 size={18} />}
            {editPromo ? 'Update Campaign' : 'Launch Promotion'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromotionModal;
