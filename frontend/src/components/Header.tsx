import React from 'react';
import { Search, Bell } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  user: User | null;
}

const Header: React.FC<HeaderProps> = ({ searchTerm, setSearchTerm, user }) => {
  return (
    <header className="flex flex-col-reverse md:flex-row justify-between items-center md:items-start lg:items-center gap-4 md:gap-0 mb-6 md:mb-8 w-full">
      <div className="relative w-full md:max-w-md group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#6F4E37] transition-colors" size={18} />
        <input
          type="text"
          placeholder="Search product or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border-2 border-transparent rounded-2xl py-3 md:py-4 pl-12 pr-4 shadow-sm focus:border-[#6F4E37] outline-none transition-all font-medium text-gray-700 text-sm md:text-base"
        />
      </div>

      <div className="flex justify-between w-full md:w-auto items-center gap-4 md:gap-6">
        <button className="p-3 bg-white rounded-2xl shadow-sm text-gray-400 hover:text-[#6F4E37] hover:bg-gray-50 transition-all relative">
          <Bell size={20} />
          <span className="absolute top-2.5 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
        </button>

        <div className="flex items-center gap-3 bg-white p-2 pr-4 md:pr-5 rounded-2xl shadow-sm border border-gray-50">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#6F4E37]/10 flex items-center justify-center text-[#6F4E37] font-black text-sm md:text-base">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="text-left flex flex-col justify-center">
            <p className="text-xs md:text-sm font-black text-gray-800 leading-tight">{user?.username || 'Guest'}</p>
            <p className="text-[9px] md:text-[10px] text-gray-400 font-bold uppercase tracking-wider">{user?.role || 'Staff'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
