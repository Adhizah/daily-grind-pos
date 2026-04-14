import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Package, Info, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { api } from '../services/api';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  product?: Product | null;
}

const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSave, product }) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'Hot Coffee',
    price: 0,
    stock: 0,
    barcode: '',
    description: '',
    image: '',
    sizes: '["M"]',
    default_sugar: '50%',
    default_ice: '70%',
    mood: 'Hot',
    is_active: 1
  });

  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['Hot Coffee', 'Iced Coffee', 'Frappes', 'Pastries', 'Specialty', 'Other'];

  useEffect(() => {
    if (product) {
      setFormData(product);
      setImagePreview(product.image || '');
    } else {
      setFormData({
        name: '',
        category: 'Hot Coffee',
        price: 0.00,
        stock: 0,
        barcode: `DG${Math.floor(1000 + Math.random() * 9000)}`,
        description: '',
        image: '',
        sizes: '["M"]',
        default_sugar: '50%',
        default_ice: '70%',
        mood: 'Hot',
        is_active: 1
      });
      setImagePreview('');
    }
    setError('');
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic size validation
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be less than 2MB');
      return;
    }

    try {
      setUploading(true);
      setError('');
      const res = await api.uploadImage(file);
      if (res.success) {
        setImagePreview(res.url);
        setFormData(prev => ({ ...prev, image: res.url }));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name?.trim()) {
      setError('Product Name is required');
      return;
    }
    if (!formData.category) {
      setError('Category is required');
      return;
    }
    if ((formData.price || 0) < 0.01) {
      setError('Price must be at least GH₵ 0.01');
      return;
    }
    if (formData.stock === undefined || formData.stock < 0) {
      setError('Stock Quantity is required and cannot be negative');
      return;
    }

    try {
      if (product?.product_id) {
        await api.updateProduct(product.product_id, formData);
      } else {
        await api.createProduct(formData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save product. Barcode might be a duplicate.');
    }
  };

  const handleSizeToggle = (size: string) => {
    try {
      let currentSizes = JSON.parse(formData.sizes || '[]');
      if (currentSizes.includes(size)) {
        currentSizes = currentSizes.filter((s: string) => s !== size);
      } else {
        currentSizes.push(size);
      }
      setFormData({ ...formData, sizes: JSON.stringify(currentSizes) });
    } catch (e) {
      setFormData({ ...formData, sizes: JSON.stringify([size]) });
    }
  };

  const isSizeSelected = (size: string) => {
    try {
      return JSON.parse(formData.sizes || '[]').includes(size);
    } catch {
      return false;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-scaleIn border border-gray-100">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center flex-shrink-0 bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-[#553722]">
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
              {product ? `Editing: ${product.name}` : 'Create a new item for your catalog'}
            </p>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white text-gray-400 rounded-full hover:bg-gray-100 transition-all shadow-sm border border-gray-100 active:scale-90">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 scrollbar-hide">
          {error && (
            <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 flex gap-3 items-center animate-shake">
              <AlertCircle size={20} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form id="productForm" onSubmit={handleSubmit} className="space-y-8">
            {/* Image & Basic Info Row */}
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-shrink-0">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Product Image</label>
                 <div 
                   className="w-32 h-32 rounded-3xl bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center overflow-hidden cursor-pointer relative group transition-all hover:border-[#6F4E37] hover:bg-gray-100/50"
                   onClick={() => fileInputRef.current?.click()}
                 >
                   {imagePreview ? (
                     <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                   ) : (
                     <div className="text-center p-4">
                       <Upload className="text-gray-300 mx-auto mb-2" size={24} />
                       <span className="text-[9px] font-black text-gray-400 uppercase leading-tight block">Click to upload</span>
                     </div>
                   )}
                   <div className="absolute inset-0 bg-[#6F4E37]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <span className="text-white text-[10px] font-black uppercase tracking-widest bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-sm">Change</span>
                   </div>
                   {uploading && (
                     <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-[#6F4E37] border-t-transparent rounded-full animate-spin"></div>
                     </div>
                   )}
                 </div>
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   className="hidden" 
                   accept="image/*"
                   onChange={handleImageUpload}
                 />
              </div>

              <div className="flex-1 space-y-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Product Name *</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-gray-700"
                    placeholder="e.g. Vanilla Latte"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Category</label>
                    <div className="relative">
                      <select 
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm text-gray-700 appearance-none shadow-sm"
                      >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Info size={14} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Barcode</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={formData.barcode}
                        onChange={e => setFormData({...formData, barcode: e.target.value})}
                        className="flex-1 bg-gray-50 border-2 border-transparent rounded-2xl px-4 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm text-gray-700"
                      />
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, barcode: `DG${Math.floor(1000 + Math.random() * 9000)}`})}
                        className="px-4 bg-gray-100 text-gray-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-colors border border-gray-200"
                      >
                        Auto
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing & Stock Row */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Price (GH₵) *</label>
                <div className="relative">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-400 text-sm">GH₵</div>
                  <input 
                    required 
                    type="number" 
                    step="0.01" 
                    min="0.01"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-16 pr-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-black text-lg text-[#6F4E37]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">
                  {product ? 'Current Stock' : 'Initial Stock *'}
                </label>
                <div className="relative">
                  <Package className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    required 
                    type="number" 
                    min="0"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-14 pr-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-black text-lg text-[#553722]"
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
                placeholder="Brief description of the product for staff..."
              />
            </div>

            {/* Advanced Options Section */}
            <div className="bg-gray-50/50 p-6 rounded-[32px] border border-gray-100 shadow-inner">
              <h4 className="text-xs font-black text-[#553722] mb-6 flex items-center gap-2 uppercase tracking-widest">
                <Info size={16} /> Advanced Specifications
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Available Sizes</label>
                  <div className="flex gap-3">
                    {['S', 'M', 'L'].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSizeToggle(size)}
                        className={`w-12 h-12 rounded-2xl font-black text-sm border-2 transition-all flex items-center justify-center ${
                          isSizeSelected(size) ? 'bg-[#6F4E37] border-[#6F4E37] text-white shadow-lg shadow-[#6F4E37]/20' : 'bg-white border-gray-200 text-gray-400 hover:border-[#6F4E37]/50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Mood (Temperature)</label>
                  <div className="flex gap-4">
                     <label className="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl border border-gray-200 cursor-pointer hover:border-[#6F4E37] transition-all group">
                       <input type="radio" name="mood" value="Hot" checked={formData.mood === 'Hot'} onChange={() => setFormData({...formData, mood: 'Hot'})} className="w-4 h-4 accent-[#6F4E37]" />
                       <span className="text-sm font-bold text-gray-600 group-hover:text-[#6F4E37]">Hot</span>
                     </label>
                     <label className="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl border border-gray-200 cursor-pointer hover:border-[#6F4E37] transition-all group">
                       <input type="radio" name="mood" value="Cold" checked={formData.mood === 'Cold'} onChange={() => setFormData({...formData, mood: 'Cold'})} className="w-4 h-4 accent-[#6F4E37]" />
                       <span className="text-sm font-bold text-gray-600 group-hover:text-[#6F4E37]">Cold</span>
                     </label>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Default Sugar Level</label>
                  <select 
                    value={formData.default_sugar}
                    onChange={e => setFormData({...formData, default_sugar: e.target.value})}
                    className="w-full bg-white border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:border-[#6F4E37] shadow-sm appearance-none"
                  >
                    {['0%', '25%', '50%', '75%', '100%'].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Default Ice Level</label>
                  <select 
                    value={formData.default_ice}
                    onChange={e => setFormData({...formData, default_ice: e.target.value})}
                    className="w-full bg-white border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:border-[#6F4E37] shadow-sm appearance-none"
                  >
                    {['0%', '30%', '50%', '70%', '100%'].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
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
            form="productForm"
            type="submit" 
            disabled={uploading}
            className="flex-2 px-12 py-4 rounded-[20px] bg-[#6F4E37] text-white font-black hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-[0.98] text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {uploading ? (
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : null}
            {product ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
