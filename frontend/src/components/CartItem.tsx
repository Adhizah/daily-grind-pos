import React from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { CartItem as CartItemType } from '../types';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: number, delta: number, size: string, sugar: string, mood: string, ice: string) => void;
  onRemove: (id: number, size: string, sugar: string, mood: string, ice: string) => void;
}

const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <div className="flex gap-3 group animate-slideIn">
      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center relative overflow-hidden flex-shrink-0">
        <img 
          src={item.image || '/images/espresso.jpg'} 
          alt={item.name}
          className="w-full h-full object-cover"
        />
        {item.mood === 'Cold' && (
           <div className="absolute inset-0 bg-blue-400/5" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-0.5">
          <h4 className="text-[13px] font-black text-[#553722] line-clamp-1 pr-2">{item.name}</h4>
          <button 
            onClick={() => {
              if (window.confirm(`Are you sure you want to remove ${item.name} from the cart?`)) {
                onRemove(item.product_id, item.size, item.sugar, item.mood, item.ice);
              }
            }}
            className="text-gray-300 hover:text-red-500 transition-colors p-0.5 flex-shrink-0"
          >
            <X size={12} />
          </button>
        </div>
        
        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tight mb-2">
          {item.size} · {item.mood} · {item.sugar} Sug · {item.ice} Ice
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-0.5 px-1.5 border border-gray-100">
            <button
              onClick={() => onUpdateQuantity(item.product_id, -1, item.size, item.sugar, item.mood, item.ice)}
              className="w-5 h-5 rounded-md bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-[#6F4E37] transition-all"
            >
              <Minus size={10} />
            </button>
            <span className="text-[11px] font-black text-[#553722] min-w-[14px] text-center">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.product_id, 1, item.size, item.sugar, item.mood, item.ice)}
              className="w-5 h-5 rounded-md bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-[#6F4E37] transition-all"
            >
              <Plus size={10} />
            </button>
          </div>
          <span className="text-xs font-black text-[#6F4E37]">
            GH₵ {(item.price * item.quantity).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
