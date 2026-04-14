import React from 'react';
import { 
  LayoutGrid, 
  Coffee, 
  Waves, 
  Milk, 
  Cookie, 
  Pizza 
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const CATEGORIES: Category[] = [
  { id: 'All', name: 'All', icon: <LayoutGrid size={20} /> },
  { id: 'Hot Coffee', name: 'Hot Coffee', icon: <Coffee size={20} /> },
  { id: 'Iced Coffee', name: 'Iced Coffee', icon: <Waves size={20} /> },
  { id: 'Frappes', name: 'Frappes', icon: <Milk size={20} /> },
  { id: 'Pastries', name: 'Pastries', icon: <Cookie size={20} /> },
  { id: 'Specialty', name: 'Specialty', icon: <Pizza size={20} /> },
];

interface CategoryListProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({ selectedCategory, onSelectCategory }) => {
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-black text-[#553722] mb-6">Choose Category</h2>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`flex flex-col items-center justify-center min-w-[100px] h-28 rounded-[32px] transition-all duration-300 ${
              selectedCategory === cat.id
                ? 'bg-[#6F4E37] text-white shadow-xl shadow-[#6F4E37]/20 -translate-y-1'
                : 'bg-white text-gray-500 hover:bg-[#6F4E37]/10 hover:text-[#6F4E37] shadow-sm'
            }`}
          >
            <div
              className={`mb-3 p-3 rounded-2xl ${
                selectedCategory === cat.id ? 'bg-white/10' : 'bg-gray-100'
              }`}
            >
              {cat.icon}
            </div>
            <span className="text-xs font-black tracking-tight">{cat.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryList;
