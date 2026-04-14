import React from 'react';
import { AlertTriangle, EyeOff } from 'lucide-react';
import { Product } from '../types';
import { api } from '../services/api';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  product: Product | null;
  isAdmin?: boolean;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ isOpen, onClose, onConfirm, product, isAdmin }) => {
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    setError('');
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const handleDelete = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.deleteProduct(product.product_id);
      onConfirm();
    } catch (err: any) {
      if (err.message.includes('sales history')) {
        setError('This product has a sales history and cannot be completely deleted for data integrity. We recommend disabling it instead.');
      } else {
        setError(err.message || 'Failed to delete product');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDisableInstead = async () => {
    setLoading(true);
    setError('');
    try {
      await api.toggleProductStatus(product.product_id, 0);
      onConfirm();
    } catch (err: any) {
      setError('Failed to disable product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-sm p-8 shadow-2xl animate-scaleIn text-center border border-gray-100">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${isAdmin && !error.includes('sales history') ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-500'}`}>
          {isAdmin && !error.includes('sales history') ? <AlertTriangle size={40} /> : <EyeOff size={40} />}
        </div>
        
        <h2 className="text-2xl font-black text-[#553722] mb-2">
          {isAdmin && !error.includes('sales history') ? 'Delete Product?' : 'Disable Product?'}
        </h2>
        <p className="text-gray-500 text-sm font-medium mb-8 leading-relaxed px-2">
          {isAdmin && !error.includes('sales history') 
            ? `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`
            : `Managers cannot delete products with sales history. Would you like to disable "${product.name}" instead?`}
        </p>

        {error && (
          <div className="mb-8 p-4 bg-orange-50 text-orange-700 rounded-2xl text-xs font-bold border border-orange-100 text-left flex gap-3 items-start">
            <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {isAdmin && !error.includes('sales history') ? (
            <button 
              onClick={handleDelete}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-red-500 text-white font-black hover:bg-red-600 shadow-xl shadow-red-500/20 transition-all text-sm disabled:opacity-50 active:scale-[0.98]"
            >
              Confirm Permanent Delete
            </button>
          ) : (
            <button 
              onClick={handleDisableInstead}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all text-sm disabled:opacity-50 active:scale-[0.98]"
            >
              Disable Product
            </button>
          )}
          <button 
            onClick={onClose}
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gray-100 text-gray-600 font-black hover:bg-gray-200 transition-colors text-sm active:scale-[0.98]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
