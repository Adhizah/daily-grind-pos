import React, { useState, useEffect } from 'react';
import { X, Flame, Waves, Plus } from 'lucide-react';
import { Product, CartItem } from '../types';

interface AddToCartModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart: (item: CartItem) => void;
}

const AddToCartModal: React.FC<AddToCartModalProps> = ({ isOpen, onClose, product, onAddToCart }) => {
  const [size, setSize] = useState<'S' | 'M' | 'L'>('M');
  const [mood, setMood] = useState<'Hot' | 'Cold'>('Hot');
  const [sugar, setSugar] = useState<'0%' | '25%' | '50%' | '75%' | '100%'>('50%');
  const [ice, setIce] = useState<'0%' | '30%' | '50%' | '70%' | '100%'>('70%');

  useEffect(() => {
    if (product) {
      setSize('M');
      setMood(product.category === 'Iced Coffee' || product.category === 'Frappes' ? 'Cold' : 'Hot');
      setSugar('50%');
      setIce('70%');
    }
  }, [product, isOpen]);

  if (!isOpen || !product) return null;

  const getDisplayPrice = () => {
    let finalPrice = product.price;
    if (size === 'S') finalPrice -= 0.5;
    if (size === 'L') finalPrice += 0.5;
    return Math.max(0.1, finalPrice);
  };

  const handleAdd = () => {
    onAddToCart({
      ...product,
      price: getDisplayPrice(),
      quantity: 1,
      size,
      mood,
      sugar,
      ice
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-slideUp">
        <div className="p-6 md:p-8 flex justify-between items-center border-b border-gray-50">
          <h2 className="text-2xl font-black text-[#553722]">Customize</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="flex gap-4 items-center mb-6">
             <img src={product.image || '/images/espresso.jpg'} alt={product.name} className="w-20 h-20 rounded-2xl object-cover shadow-sm" />
             <div>
                <h3 className="font-black text-[#553722] text-lg">{product.name}</h3>
                <p className="text-gray-400 font-bold text-sm">GH₵ {getDisplayPrice().toFixed(2)}</p>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Mood</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setMood('Hot')}
                  className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all font-black text-xs ${
                    mood === 'Hot' ? 'bg-[#E6BEA4] text-[#6F4E37] shadow-md shadow-[#E6BEA4]/30' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <Flame size={14} /> Hot
                </button>
                <button 
                  onClick={() => setMood('Cold')}
                  className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all font-black text-xs ${
                    mood === 'Cold' ? 'bg-[#A4CEE6] text-[#2D5A7E] shadow-md shadow-[#A4CEE6]/30' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <Waves size={14} /> Cold
                </button>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Size</p>
              <div className="flex gap-2">
                {(['S', 'M', 'L'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`flex-1 py-2.5 rounded-xl flex items-center justify-center font-black text-xs transition-all ${
                      size === s
                        ? 'bg-[#553722] text-white shadow-md shadow-[#553722]/20'
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Ice Level</p>
              <div className="flex gap-2">
                {(['0%', '30%', '50%', '70%', '100%'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setIce(level)}
                    className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all ${
                      ice === level 
                        ? 'bg-[#553722] text-white shadow-md shadow-[#553722]/20' 
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Sugar Level</p>
              <div className="flex gap-2">
                {(['0%', '25%', '50%', '75%', '100%'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setSugar(level)}
                    className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all ${
                      sugar === level 
                        ? 'bg-[#553722] text-white shadow-md shadow-[#553722]/20' 
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 pt-0 mt-4">
          <button
            onClick={handleAdd}
            className="w-full bg-[#6F4E37] text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-[#6F4E37]/20 flex items-center justify-center gap-2 hover:bg-[#553722] active:scale-[0.98] transition-all"
          >
            <Plus size={18} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddToCartModal;
