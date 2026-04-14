import React from 'react';
import { Flame, Waves, Plus, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div 
      onClick={() => product.stock > 0 && onAddToCart(product)}
      className={`bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 transition-all flex flex-col group cursor-pointer ${
        product.stock > 0 ? 'hover:border-[#6F4E37]/20 hover:shadow-md' : 'opacity-60 cursor-not-allowed'
      }`}
    >
      <div className="relative mb-3 overflow-hidden rounded-[20px] h-36">
        <img 
          src={product.image || '/images/espresso.jpg'} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-black text-[#6F4E37] shadow-sm">
          GH₵ {product.price.toFixed(2)}
        </div>
        
        {product.stock <= 0 ? (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-red-500 text-white px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg">Out of Stock</span>
          </div>
        ) : product.stock <= 10 ? (
          <div className="absolute top-2 left-2 bg-orange-500/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-black text-white shadow-sm flex items-center gap-1 uppercase tracking-widest">
            <Flame size={12} />
            Low Stock ({product.stock})
          </div>
        ) : (
          <div className="absolute top-2 left-2 bg-green-500/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-black text-white shadow-sm flex items-center gap-1 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            <CheckCircle2 size={12} />
            In Stock
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1">
        <h3 className="text-base font-black text-[#553722] mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{product.category}</p>
        
        <button
          disabled={product.stock <= 0}
          className="w-full bg-gray-50 text-[#553722] py-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 group-hover:bg-[#6F4E37] group-hover:text-white transition-all disabled:opacity-50 mt-auto"
        >
          <Plus size={14} />
          {product.stock > 0 ? 'Select' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
