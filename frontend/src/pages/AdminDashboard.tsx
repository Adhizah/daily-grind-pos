import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Package, 
  AlertTriangle,
  Download,
  Plus,
  Users
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#553722', '#6F4E37', '#A4CEE6', '#E6BEA4'];

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('Today');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [todayStats, setTodayStats] = useState({ total_orders: 0, revenue: 0, avg_order_value: 0, items_sold: 0 });
  const [topProducts, setTopProducts] = useState<{id: number, name: string, sold: number, revenue: number}[]>([]);
  const [lowStockItems, setLowStockItems] = useState<{id: number, name: string, stock: number, reorder: number}[]>([]);
  const [recentOrders, setRecentOrders] = useState<{id: number, time: string, items: number, total: number, method: string, status: string}[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [today, top, lowStock, recent] = await Promise.all([
        api.getTodayReport(dateRange),
        api.getTopProducts(),
        api.getLowStock(),
        api.getRecentOrders()
      ]);
      
      setTodayStats(today);
      setTopProducts(top);
      setLowStockItems(lowStock);
      setRecentOrders(recent);
    } catch (err: any) {
      console.error('Failed to load dashboard data', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (name: string): string => {
    const images: { [key: string]: string } = {
      'americano': '/images/americano.jpg',
      'cappuccino': '/images/cappuccino.jpg',
      'caramel frappe': '/images/caramel-frappe.jpg',
      'caramel macchiato': '/images/caramel-machiato.jpg',
      'chocolate frappe': '/images/chocolate-frappe.jpg',
      'coffee frappe': '/images/coffee-frappe.jpg',
      'latte': '/images/coffee-latte.jpg',
      'cold brew': '/images/cold-brew.jpg',
      'cookie': '/images/cookies.jpg',
      'croissant': '/images/croissant.jpg',
      'espresso': '/images/espresso.jpg',
      'extra shot': '/images/extra-shot.jpg',
      'flat white': '/images/flat-white.jpg',
      'hazelnut latte': '/images/hazelnut-latte.jpg',
      'iced americano': '/images/iced-americano.jpg',
      'iced cappuccino': '/images/iced-cappuccino.jpg',
      'iced latte': '/images/iced-latte.jpg',
      'iced mocha': '/images/iced-mocha.jpg',
      'macchiato': '/images/macchiato.jpg',
      'mocha frappe': '/images/mocha-frappe.jpg',
      'mocha': '/images/mocha.jpg',
      'muffin': '/images/muffins.jpg',
      'vanilla frappe': '/images/vanilla-frappe.jpg',
      'vanilla latte': '/images/vanilla-latte.jpg',
      'whipped cream': '/images/whipped-cream.jpg',
    };
    const key = Object.keys(images)
      .sort((a, b) => b.length - a.length)
      .find(k => name.toLowerCase().includes(k));
    return key ? images[key] : '/images/espresso.jpg';
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
        <Sidebar activePath="/admin" />
        <main className="flex-1 flex flex-col h-full items-center justify-center pl-0 md:pl-20">
          <div className="w-12 h-12 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="font-black text-xs uppercase tracking-widest text-[#6F4E37]">Loading Dashboard...</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
        <Sidebar activePath="/admin" />
        <main className="flex-1 flex flex-col h-full items-center justify-center pl-0 md:pl-20">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <p className="font-black text-lg text-[#553722] mb-2">{error}</p>
          <button onClick={fetchDashboardData} className="px-4 py-2 bg-[#6F4E37] text-white rounded-xl font-bold">Retry</button>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/admin" />
      
      <main className="flex-1 flex flex-col h-full overflow-y-auto pl-0 pb-16 md:pl-20 md:pb-0 scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Dashboard Overview</h1>
            <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">Welcome back, {user?.full_name || user?.username || 'Admin'}</p>
          </div>
          <div className="flex flex-wrap gap-2 md:gap-3">
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-white border border-gray-200 text-[#553722] font-black text-xs md:text-sm rounded-xl px-3 md:px-4 py-2 outline-none focus:border-[#6F4E37] transition-all"
            >
              <option value="Today">Today</option>
              <option value="Yesterday">Yesterday</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
            </select>
            <button className="bg-[#6F4E37] text-white px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-2 hover:bg-[#553722] transition-all shadow-lg shadow-[#6F4E37]/20">
              <Download size={16} />
              <span className="hidden sm:inline">Export Report</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-[#E6BEA4]/20 text-[#6F4E37] flex items-center justify-center">
                <DollarSign size={24} />
              </div>
            </div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
            <h3 className="text-3xl font-black text-[#553722]">GH₵ {(todayStats.revenue || 0).toFixed(2)}</h3>
          </div>
          
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-[#E6BEA4]/20 text-[#6F4E37] flex items-center justify-center">
                <ShoppingCart size={24} />
              </div>
            </div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Orders</p>
            <h3 className="text-3xl font-black text-[#553722]">{todayStats.total_orders || 0}</h3>
          </div>

          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-[#E6BEA4]/20 text-[#6F4E37] flex items-center justify-center">
                <TrendingUp size={24} />
              </div>
            </div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Avg Order Value</p>
            <h3 className="text-3xl font-black text-[#553722]">GH₵ {(todayStats.avg_order_value || 0).toFixed(2)}</h3>
          </div>

          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-[#E6BEA4]/20 text-[#6F4E37] flex items-center justify-center">
                <Package size={24} />
              </div>
            </div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Items Sold</p>
            <h3 className="text-3xl font-black text-[#553722]">{todayStats.items_sold || 0}</h3>
          </div>
        </div>



        {/* Bottom Row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          
          {/* Top Products */}
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col xl:col-span-1">
            <h2 className="text-lg font-black text-[#553722] mb-6">Top Selling Products</h2>
            <div className="space-y-4 flex-1">
              {topProducts.length > 0 ? topProducts.map((prod, idx) => (
                <div key={prod.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="font-black text-gray-300 w-4">{idx + 1}</div>
                  <img src={getProductImage(prod.name)} alt={prod.name} className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                  <div className="flex-1">
                    <h4 className="font-black text-sm text-[#553722] line-clamp-1">{prod.name}</h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{prod.sold} sold</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-[#6F4E37]">GH₵ {prod.revenue.toFixed(2)}</p>
                  </div>
                </div>
              )) : (
                <div className="text-gray-400 font-bold text-center mt-4">No top products</div>
              )}
            </div>
          </div>

          {/* Recent Orders & Low Stock */}
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col xl:col-span-2">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-lg font-black text-[#553722]">Recent Orders</h2>
               <button className="text-xs font-black text-[#6F4E37] hover:underline">View All</button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] text-gray-400 uppercase tracking-widest">
                    <th className="pb-3 font-black">Order ID</th>
                    <th className="pb-3 font-black">Time</th>
                    <th className="pb-3 font-black">Items</th>
                    <th className="pb-3 font-black">Total</th>
                    <th className="pb-3 font-black">Payment</th>
                    <th className="pb-3 font-black">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length > 0 ? recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 font-black text-[#553722]">#DG-{order.id}</td>
                      <td className="py-4 text-sm font-bold text-gray-500">{order.time}</td>
                      <td className="py-4 text-sm font-bold text-gray-500">{order.items}</td>
                      <td className="py-4 font-black text-[#6F4E37]">GH₵ {order.total.toFixed(2)}</td>
                      <td className="py-4 text-sm font-bold text-gray-500">{order.method}</td>
                      <td className="py-4">
                        <span className="bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-400 font-bold">No recent orders found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6">
               <h2 className="text-lg font-black text-[#553722] mb-4 flex items-center gap-2">
                 <AlertTriangle size={18} className="text-red-500" />
                 Low Stock Alerts
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {lowStockItems.length > 0 ? lowStockItems.map(item => (
                   <div key={item.id} className="bg-red-50 border border-red-100 rounded-xl p-4 flex justify-between items-center">
                     <div>
                       <h4 className="font-black text-sm text-red-900">{item.name}</h4>
                       <p className="text-xs text-red-600 font-bold">{item.stock} left (Reorder at {item.reorder})</p>
                     </div>
                     <button className="bg-white text-red-600 text-xs font-black px-3 py-1.5 rounded-lg shadow-sm border border-red-100 hover:bg-red-50 transition-all">
                       Restock
                     </button>
                   </div>
                 )) : (
                   <div className="col-span-3 text-gray-400 font-bold text-center">No low stock items</div>
                 )}
               </div>
            </div>
          </div>
          
        </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
