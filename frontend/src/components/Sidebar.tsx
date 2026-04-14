import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  LayoutDashboard,
  Utensils, 
  History, 
  BarChart3, 
  Tag, 
  Settings, 
  LogOut,
  Coffee,
  Users,
  UserCog,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activePath: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activePath }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { state: { message: 'Logged out successfully' } });
  };

  const isAdmin = user?.role === 'Admin';
  const isManager = user?.role === 'Manager';

  const menuItems = [
    { icon: <Home size={20} />, path: '/pos', id: 'pos', label: 'POS' },
    ...(isAdmin || isManager ? [{ icon: <LayoutDashboard size={20} />, path: '/admin', id: 'admin', label: 'Dashboard' }] : []),
    ...(isAdmin || isManager ? [{ icon: <Utensils size={20} />, path: '/menu', id: 'menu', label: 'Menu' }] : []),
    ...(isAdmin || isManager ? [{ icon: <History size={20} />, path: '/history', id: 'history', label: 'History' }] : []),
    ...(isAdmin || isManager ? [{ icon: <Users size={20} />, path: '/customers', id: 'customers', label: 'Customers' }] : []),
    ...(isAdmin ? [{ icon: <UserCog size={20} />, path: '/users', id: 'users', label: 'Users' }] : []),
    ...(isAdmin || isManager ? [{ icon: <BarChart3 size={20} />, path: '/reports', id: 'reports', label: 'Reports' }] : []),
    ...(isAdmin || isManager ? [{ icon: <Tag size={20} />, path: '/promos', id: 'promos', label: 'Promos' }] : []),
    ...(isAdmin || isManager ? [{ icon: <Settings size={20} />, path: '/settings', id: 'settings', label: 'Settings' }] : []),
  ];

  return (
    <aside className={`fixed left-0 bottom-0 md:top-0 h-16 md:h-full w-full ${isExpanded ? 'md:w-64' : 'md:w-20'} flex md:flex-col items-center md:items-stretch py-2 md:py-8 px-4 md:px-0 bg-white border-t md:border-t-0 md:border-r border-gray-100 z-50 overflow-x-auto overflow-y-hidden md:overflow-y-auto scrollbar-hide shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] ${isExpanded ? 'md:shadow-2xl' : 'md:shadow-none'} justify-between md:justify-start print:hidden transition-all duration-300 ease-in-out`}>
      <div className={`hidden md:flex ${isExpanded ? 'w-full px-6 justify-start' : 'justify-center'} items-center mb-8 flex-shrink-0 transition-all`}>
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-12 h-12 bg-[#6F4E37] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#6F4E37]/20 flex-shrink-0">
            <Coffee size={24} />
          </div>
          <span className={`font-black text-[#553722] text-xl whitespace-nowrap transition-all duration-300 ${isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
            Daily Grind
          </span>
        </div>
      </div>

      <nav className={`flex md:flex-col gap-1 md:gap-2 flex-1 items-center md:items-stretch ${isExpanded ? 'px-4' : 'px-0 md:px-2'} justify-start w-full`}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            title={item.label}
            className={`flex ${isExpanded ? 'flex-row items-center gap-4 px-4 py-3.5' : 'flex-col items-center justify-center gap-1 w-[4.5rem] py-2 md:py-3 md:w-16'} rounded-2xl transition-all duration-200 flex-shrink-0 ${
              activePath === item.path
                ? 'bg-[#6F4E37] text-white shadow-md shadow-[#6F4E37]/20'
                : 'text-gray-400 hover:bg-[#6F4E37]/10 hover:text-[#6F4E37]'
            }`}
          >
            <div className="flex-shrink-0">{item.icon}</div>
            <span className={`${isExpanded ? 'text-sm font-black' : 'text-[9px] md:text-[10px] font-black tracking-tight'} whitespace-nowrap overflow-hidden`}>
              {item.label}
            </span>
          </button>
        ))}
        <div className="md:hidden flex-1"></div>
        <button 
          onClick={handleLogout}
          title="Logout"
          className="md:hidden flex flex-col items-center justify-center gap-1 w-[4.5rem] py-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
        >
          <LogOut size={20} />
          <span className="text-[9px] font-black tracking-tight">Logout</span>
        </button>
      </nav>

      <div className={`hidden md:flex flex-col mt-auto ${isExpanded ? 'px-4 w-full' : 'items-center'} flex-shrink-0 gap-2`}>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className={`flex ${isExpanded ? 'flex-row items-center gap-4 px-4 py-3' : 'flex-col items-center justify-center gap-1 w-16 py-3'} text-gray-400 hover:bg-gray-100 rounded-2xl transition-colors`}
        >
          <div className="flex-shrink-0">{isExpanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}</div>
          <span className={`${isExpanded ? 'text-sm font-black opacity-100' : 'text-[10px] font-black tracking-tight opacity-100'} whitespace-nowrap transition-all`}>
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
        </button>

        <button 
          onClick={handleLogout}
          title="Logout"
          className={`flex ${isExpanded ? 'flex-row items-center gap-4 px-4 py-3' : 'flex-col items-center justify-center gap-1 w-16 py-3'} text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-colors`}
        >
          <div className="flex-shrink-0"><LogOut size={20} /></div>
          <span className={`${isExpanded ? 'text-sm font-black opacity-100' : 'text-[10px] font-black tracking-tight opacity-100'} whitespace-nowrap transition-all`}>
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
