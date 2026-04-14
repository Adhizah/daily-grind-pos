import React, { useState, useEffect } from 'react';
import { Download, Search, FileText, CheckCircle2, Ban, Undo2, Filter, AlertCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import { Sale, OrderItem, Customer } from '../types';
import { useAuth } from '../context/AuthContext';
import OrderDetailsModal from '../components/OrderDetailsModal';

const SalesHistory: React.FC = () => {
  const { user } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState('Today');
  
  // Pagination
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const isAdminOrManager = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => {
    fetchSales();
  }, [statusFilter, dateRange, user]);

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const fetchSales = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { status: statusFilter };
      
      const today = new Date();
      if (dateRange === 'Today') {
        params.start_date = today.toISOString().split('T')[0];
        params.end_date = params.start_date;
      } else if (dateRange === 'Yesterday') {
        const y = new Date(today);
        y.setDate(y.getDate() - 1);
        params.start_date = y.toISOString().split('T')[0];
        params.end_date = params.start_date;
      } else if (dateRange === 'Last 7 Days') {
        const l7 = new Date(today);
        l7.setDate(l7.getDate() - 7);
        params.start_date = l7.toISOString().split('T')[0];
        params.end_date = today.toISOString().split('T')[0];
      } else if (dateRange === 'Last 30 Days') {
        const l30 = new Date(today);
        l30.setDate(l30.getDate() - 30);
        params.start_date = l30.toISOString().split('T')[0];
        params.end_date = today.toISOString().split('T')[0];
      }

      if (!isAdminOrManager && user) {
         params.user_id = user.user_id.toString();
      }

      const data = await api.getSales(params);
      setSales(data);
      setCurrentPage(1); // Reset on filter change
    } catch (err) {
      console.error(err);
      showStatus('error', 'Failed to fetch sales');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await fetch('http://127.0.0.1:5001/api/sales/export').then(res => res.blob());
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showStatus('error', 'Failed to export CSV');
    }
  };

  const viewDetails = async (id: number) => {
    try {
      const res = await api.getSale(id);
      if (res.success) {
        setSelectedSale(res.sale);
        setSelectedItems(res.items);
        setSelectedCustomer(res.customer);
        setIsModalOpen(true);
      }
    } catch (err) {
      showStatus('error', 'Failed to load details');
    }
  };

  const handleStatusUpdate = async (id: number, action: 'refund' | 'cancel') => {
    if (!window.confirm(`Are you sure you want to ${action} this order?`)) return;
    try {
      await api.updateSaleStatus(id, action);
      setIsModalOpen(false);
      fetchSales();
      showStatus('success', `Order successfully ${action}ed`);
    } catch (err) {
      showStatus('error', `Failed to ${action} order`);
    }
  };

  // Derived Stats
  const totalOrders = sales.length;
  const totalRevenue = sales.reduce((sum, s) => s.status === 'Completed' ? sum + s.total_amount : sum, 0);
  const avgOrderValue = totalOrders > 0 ? (totalRevenue / sales.filter(s => s.status === 'Completed').length || 0) : 0;
  const completedRate = totalOrders > 0 ? (sales.filter(s => s.status === 'Completed').length / totalOrders) * 100 : 0;

  // Frontend search filter
  const filteredSales = sales.filter(s => 
    s.sale_id.toString().includes(searchTerm) || 
    (s.customer_name && s.customer_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const currentData = filteredSales.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/history" />

      {/* Toast */}
      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      <OrderDetailsModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sale={selectedSale}
        items={selectedItems}
        customer={selectedCustomer}
        isAdmin={isAdminOrManager}
        user={user}
        onUpdate={fetchSales}
      />

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative overflow-y-auto scrollbar-hide print:hidden">
        <div className="p-4 md:p-6 lg:p-8 space-y-6">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Sales History</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">
                {isAdminOrManager ? 'All Store Transactions' : 'Your Transaction History'}
              </p>
            </div>
            
            {isAdminOrManager && (
              <button 
                onClick={handleExport}
                className="bg-white border border-gray-200 text-gray-600 px-5 py-3 md:py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors shadow-sm text-sm whitespace-nowrap w-full md:w-auto"
              >
                <Download size={18} /> Export CSV
              </button>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Orders</p>
               <p className="text-2xl md:text-3xl font-black text-[#553722]">{totalOrders}</p>
             </div>
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
               <p className="text-2xl md:text-3xl font-black text-[#6F4E37]">GH₵ {totalRevenue.toFixed(2)}</p>
             </div>
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg Order Value</p>
               <p className="text-2xl md:text-3xl font-black text-[#553722]">GH₵ {avgOrderValue.toFixed(2)}</p>
             </div>
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Completed Rate</p>
               <p className="text-2xl md:text-3xl font-black text-[#553722]">{completedRate.toFixed(1)}%</p>
             </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-1">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search order ID or customer..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all"
                />
              </div>
              
              <div className="relative flex-1 sm:max-w-[200px]">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all appearance-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Completed">Completed</option>
                  <option value="Refunded">Refunded</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto bg-gray-50 p-1.5 rounded-2xl">
              {['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days', 'All Time'].map(range => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                    dateRange === range ? 'bg-white text-[#6F4E37] shadow-sm' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID / Date</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Items</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center">
                        <div className="w-8 h-8 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Loading history...</p>
                      </td>
                    </tr>
                  ) : currentData.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center opacity-40">
                         <FileText size={40} className="mx-auto mb-3 text-gray-400" />
                         <p className="text-xs font-black text-gray-500 uppercase tracking-widest">No sales found</p>
                      </td>
                    </tr>
                  ) : (
                    currentData.map((sale) => (
                      <tr key={sale.sale_id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="p-4">
                          <p className="font-black text-sm text-[#553722] mb-0.5">#DG-{sale.sale_id}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            {new Date(sale.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                        </td>
                        <td className="p-4">
                          <p className="font-black text-sm text-[#553722] mb-0.5">{sale.customer_name || 'Walk-in'}</p>
                          {isAdminOrManager && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{sale.cashier_name}</p>}
                        </td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 rounded-xl text-xs font-black text-gray-600">
                            {sale.items_count || 0}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-black text-[#6F4E37] text-sm mb-0.5">GH₵ {sale.total_amount.toFixed(2)}</p>
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 px-1.5 py-0.5 rounded">
                            {sale.payment_method}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                           <span className={`inline-block px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                             sale.status === 'Completed' ? 'bg-green-50 text-green-600' :
                             sale.status === 'Refunded' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                           }`}>
                             {sale.status}
                           </span>
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => viewDetails(sale.sale_id)}
                            className="px-4 py-2 bg-gray-100 text-[#553722] rounded-xl text-xs font-black hover:bg-[#6F4E37] hover:text-white transition-colors"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {!loading && filteredSales.length > 0 && (
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rows:</span>
                   <select 
                     value={itemsPerPage} 
                     onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                     className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold outline-none text-[#553722]"
                   >
                     <option value={10}>10</option>
                     <option value={25}>25</option>
                     <option value={50}>50</option>
                   </select>
                </div>
                <div className="flex gap-2">
                  <button 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-black text-gray-500 disabled:opacity-50 hover:bg-gray-100"
                  >
                    Prev
                  </button>
                  <span className="px-3 py-1.5 text-xs font-black text-gray-600">
                    {currentPage} / {totalPages}
                  </span>
                  <button 
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-black text-gray-500 disabled:opacity-50 hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SalesHistory;