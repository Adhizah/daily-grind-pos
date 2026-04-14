import React, { useState, useEffect } from 'react';
import { X, Undo2, AlertCircle, CheckCircle2, ShoppingBag, CreditCard, Banknote, Smartphone } from 'lucide-react';
import { Sale, OrderItem, User } from '../types';
import { api } from '../services/api';

interface RefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  sale: Sale | null;
  items: OrderItem[];
  user: User | null;
}

const RefundModal: React.FC<RefundModalProps> = ({ isOpen, onClose, onSuccess, sale, items, user }) => {
  const [refundType, setRefundType] = useState<'Full' | 'Partial'>('Full');
  const [refundMethod, setRefundMethod] = useState('Original Method');
  const [reason, setReason] = useState('Customer Satisfaction');
  const [notes, setNotes] = useState('');
  const [refundedItems, setRefundedItems] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRefundType('Full');
      setRefundedItems({});
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !sale) return null;

  const toggleItemSelection = (productId: number, maxQty: number) => {
    setRefundedItems(prev => {
      const newItems = { ...prev };
      if (newItems[productId]) {
        delete newItems[productId];
      } else {
        newItems[productId] = maxQty;
      }
      return newItems;
    });
  };

  const updateItemQty = (productId: number, qty: number, maxQty: number) => {
    const validQty = Math.min(Math.max(1, qty), maxQty);
    setRefundedItems(prev => ({ ...prev, [productId]: validQty }));
  };

  const calculatePartialTotal = () => {
    return Object.entries(refundedItems).reduce((acc, [id, qty]) => {
      const item = items.find(i => i.product_id === parseInt(id));
      return acc + (item ? item.price_at_sale * qty : 0);
    }, 0);
  };

  const handleSubmit = async () => {
    if (refundType === 'Partial' && Object.keys(refundedItems).length === 0) {
      setError('Please select at least one item to refund.');
      return;
    }

    setLoading(true);
    try {
      const refundData = {
        user_id: user?.user_id,
        refund_type: refundType,
        refund_amount: refundType === 'Full' ? sale.total_amount : calculatePartialTotal(),
        refund_method: refundMethod,
        reason,
        notes,
        refunded_items: Object.entries(refundedItems).map(([id, qty]) => ({ product_id: parseInt(id), qty }))
      };

      await api.processRefund(sale.sale_id, refundData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Refund processing failed');
    } finally {
      setLoading(false);
    }
  };

  const totalToRefund = refundType === 'Full' ? sale.total_amount : calculatePartialTotal();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-xl shadow-2xl animate-scaleIn border border-gray-100 flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-[#553722]">Process Refund</h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Order #DG-{sale.sale_id}</p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white text-gray-400 rounded-full hover:bg-gray-100 shadow-sm border border-gray-100 transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 scrollbar-hide space-y-8">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 flex gap-3 items-center animate-shake">
              <AlertCircle size={20} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
             <button 
               onClick={() => setRefundType('Full')}
               className={`py-4 rounded-2xl border-2 font-black text-sm transition-all ${refundType === 'Full' ? 'border-[#6F4E37] bg-[#6F4E37]/5 text-[#6F4E37]' : 'border-gray-50 text-gray-400'}`}
             >
               Full Refund
             </button>
             <button 
               onClick={() => setRefundType('Partial')}
               className={`py-4 rounded-2xl border-2 font-black text-sm transition-all ${refundType === 'Partial' ? 'border-[#6F4E37] bg-[#6F4E37]/5 text-[#6F4E37]' : 'border-gray-50 text-gray-400'}`}
             >
               Partial Refund
             </button>
          </div>

          {refundType === 'Partial' && (
            <div className="space-y-4">
               <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Items & Quantities</h3>
               <div className="bg-gray-50 rounded-3xl p-4 border border-gray-100 space-y-3">
                  {items.map(item => (
                    <div key={item.product_id} className="flex items-center justify-between p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
                       <div className="flex items-center gap-3">
                          <input 
                            type="checkbox" 
                            checked={!!refundedItems[item.product_id]} 
                            onChange={() => toggleItemSelection(item.product_id, item.quantity)}
                            className="w-5 h-5 accent-[#6F4E37] rounded"
                          />
                          <div>
                             <p className="font-black text-sm text-[#553722]">{item.name}</p>
                             <p className="text-[10px] font-bold text-gray-400">Paid: GH₵ {item.price_at_sale.toFixed(2)}</p>
                          </div>
                       </div>
                       {refundedItems[item.product_id] && (
                         <div className="flex items-center gap-3">
                            <input 
                              type="number"
                              min="1"
                              max={item.quantity}
                              value={refundedItems[item.product_id]}
                              onChange={(e) => updateItemQty(item.product_id, parseInt(e.target.value), item.quantity)}
                              className="w-16 py-1.5 px-3 bg-gray-50 border border-gray-100 rounded-xl text-center font-black text-sm outline-none"
                            />
                            <span className="text-[10px] font-bold text-gray-400">/ {item.quantity}</span>
                         </div>
                       )}
                    </div>
                  ))}
               </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Refund Method</label>
                <select 
                  value={refundMethod}
                  onChange={e => setRefundMethod(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm"
                >
                  <option>Original Method</option>
                  <option>Cash</option>
                  <option>Store Credit</option>
                  <option>Mobile Money</option>
                </select>
             </div>
             <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Reason</label>
                <select 
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm"
                >
                  <option>Customer Satisfaction</option>
                  <option>Incorrect Item</option>
                  <option>Quality Issue</option>
                  <option>System Mistake</option>
                  <option>Other</option>
                </select>
             </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Internal Notes (Optional)</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-sm resize-none text-gray-600"
              placeholder="Provide more context for this refund..."
            />
          </div>

          <div className="bg-[#6F4E37] p-6 rounded-[32px] text-white flex justify-between items-center shadow-xl shadow-[#6F4E37]/20">
             <div>
                <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-1">Total Refund Amount</p>
                <p className="text-3xl font-black">GH₵ {totalToRefund.toFixed(2)}</p>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <Undo2 size={24} />
             </div>
          </div>
        </div>

        <div className="p-8 border-t border-gray-100 flex gap-4 bg-gray-50/50">
          <button type="button" onClick={onClose} className="flex-1 py-4 rounded-[20px] bg-white border border-gray-200 text-gray-600 font-black hover:bg-gray-50 transition-all text-sm active:scale-95">
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading || (refundType === 'Partial' && Object.keys(refundedItems).length === 0)}
            className="flex-2 px-12 py-4 rounded-[20px] bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle2 size={18} />}
            Confirm Refund
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefundModal;
