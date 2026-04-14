import React, { useState, useEffect } from 'react';
import { X, PackagePlus, PackageMinus, Info } from 'lucide-react';
import { Product } from '../types';
import { api } from '../services/api';

interface StockAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  product: Product | null;
}

const StockAdjustModal: React.FC<StockAdjustModalProps> = ({ isOpen, onClose, onSave, product }) => {
  const [adjustmentType, setAdjustmentType] = useState<'Add' | 'Remove'>('Add');
  const [amount, setAmount] = useState<number>(0);
  const [reason, setReason] = useState('Restock');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAdjustmentType('Add');
    setAmount(0);
    setReason('Restock');
    setNotes('');
    setError('');
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const handleSave = async () => {
    if (amount <= 0) {
      setError('Please enter a quantity greater than zero.');
      return;
    }
    
    const finalAdjustment = adjustmentType === 'Add' ? amount : -amount;
    const newStock = product.stock + finalAdjustment;

    if (newStock < 0) {
      setError('Final stock cannot be negative. Please check your adjustment.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.adjustStock(product.product_id, finalAdjustment, reason, notes);
      onSave();
    } catch (err: any) {
      setError(err.message || 'Failed to adjust stock');
    } finally {
      setLoading(false);
    }
  };

  const finalAdjustment = adjustmentType === 'Add' ? amount : -amount;
  const newStock = product.stock + finalAdjustment;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[32px] w-full max-w-sm p-8 shadow-2xl animate-scaleIn relative border border-gray-100">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-gray-50 text-gray-400 rounded-full hover:bg-gray-100 transition-colors">
          <X size={20} />
        </button>

        <h2 className="text-2xl font-black text-[#553722] mb-1">Adjust Inventory</h2>
        <p className="text-gray-500 text-sm font-medium mb-8 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#6F4E37]"></span>
          {product.name}
        </p>

        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold border border-red-100 flex gap-2">
            <AlertCircle size={14} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Stock Preview */}
        <div className="flex justify-between items-center bg-gray-50/50 p-6 rounded-[24px] mb-8 border border-gray-100 shadow-inner">
           <div className="text-center">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Current</p>
             <p className="text-2xl font-black text-gray-700">{product.stock}</p>
           </div>
           <div className="flex-1 flex justify-center items-center px-4">
              <div className={`h-1.5 flex-1 rounded-full ${adjustmentType === 'Add' ? 'bg-green-100' : 'bg-red-100'}`}></div>
              <div className={`px-3 py-1.5 rounded-xl flex items-center justify-center mx-2 text-white font-black text-xs shadow-md ${adjustmentType === 'Add' ? 'bg-green-500 shadow-green-500/20' : 'bg-red-500 shadow-red-500/20'}`}>
                {adjustmentType === 'Add' ? '+' : '-'}{amount}
              </div>
              <div className={`h-1.5 flex-1 rounded-full ${adjustmentType === 'Add' ? 'bg-green-100' : 'bg-red-100'}`}></div>
           </div>
           <div className="text-center">
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">New</p>
             <p className={`text-2xl font-black ${newStock < 0 ? 'text-red-500' : 'text-[#6F4E37]'}`}>{newStock}</p>
           </div>
        </div>

        <div className="space-y-6 mb-8">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Adjustment Type</label>
            <div className="flex gap-3">
              <button 
                onClick={() => setAdjustmentType('Add')}
                className={`flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 border-2 transition-all font-black text-xs ${adjustmentType === 'Add' ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-50 text-gray-400'}`}
              >
                <PackagePlus size={16} /> Add
              </button>
              <button 
                onClick={() => setAdjustmentType('Remove')}
                className={`flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 border-2 transition-all font-black text-xs ${adjustmentType === 'Remove' ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-50 text-gray-400'}`}
              >
                <PackageMinus size={16} /> Remove
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Quantity</label>
            <input 
              type="number" 
              min="0"
              value={amount}
              onChange={e => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 text-center font-black text-2xl focus:border-[#6F4E37] outline-none transition-all"
            />
          </div>

          <div>
             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Reason</label>
             <select 
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm text-gray-700 appearance-none shadow-sm"
             >
                <option value="Restock">Restock Delivery</option>
                <option value="Spoilage">Spoilage / Damage</option>
                <option value="Correction">Inventory Correction</option>
                <option value="Returned">Customer Return</option>
                <option value="Other">Other</option>
             </select>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Notes (Optional)</label>
            <div className="relative">
              <textarea 
                 value={notes}
                 onChange={e => setNotes(e.target.value)}
                 className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-sm resize-none"
                 placeholder="Provide additional context..."
                 rows={2}
              />
            </div>
          </div>
        </div>

        <button 
          onClick={handleSave}
          disabled={loading || amount <= 0 || newStock < 0}
          className="w-full py-4 rounded-2xl bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 disabled:grayscale"
        >
          {loading ? 'Processing...' : 'Confirm Stock Adjustment'}
        </button>
      </div>
    </div>
  );
};

const AlertCircle = ({ size, className }: { size: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
);

export default StockAdjustModal;
