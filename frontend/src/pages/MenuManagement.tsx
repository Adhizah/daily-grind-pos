import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Package, AlertCircle, CheckCircle2, PackagePlus, EyeOff, Eye, ChevronUp, ChevronDown, Filter, XCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

import ProductModal from '../components/ProductModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import StockAdjustModal from '../components/StockAdjustModal';

type SortField = 'name' | 'price' | 'stock';
type SortOrder = 'asc' | 'desc';

const MenuManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Modals state
  const [isProductModalOpen, setProductModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isStockModalOpen, setStockModalOpen] = useState(false);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Pagination
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const categories = ['All', 'Hot Coffee', 'Iced Coffee', 'Frappes', 'Pastries', 'Specialty', 'Other'];

  useEffect(() => {
    if (!user || (user.role !== 'Admin' && user.role !== 'Manager')) {
      navigate('/pos');
      return;
    }
    fetchProducts();
  }, [user, navigate]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      showStatus('error', 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleToggleStatus = async (id: number, currentStatus: number) => {
    try {
      await api.toggleProductStatus(id, currentStatus === 1 ? 0 : 1);
      fetchProducts();
      showStatus('success', 'Product status updated');
    } catch (err) {
      showStatus('error', 'Failed to update status');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to attempt deleting ${selectedIds.length} products? Products with sales history will be skipped.`)) return;

    setLoading(true);
    let successCount = 0;
    let failCount = 0;

    for (const id of selectedIds) {
      try {
        await api.deleteProduct(id);
        successCount++;
      } catch (err) {
        failCount++;
      }
    }
    
    setSelectedIds([]);
    fetchProducts();
    if (failCount > 0) {
      showStatus('error', `Deleted ${successCount}. Failed ${failCount} (likely has sales history).`);
    } else {
      showStatus('success', `Successfully deleted ${successCount} products.`);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setSortField('name');
    setSortOrder('asc');
    setCurrentPage(1);
  };

  const toggleSelectAll = (filteredItems: Product[]) => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map(p => p.product_id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]);
  };

  // Processing data
  const processedProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (p.barcode && p.barcode.includes(searchTerm));
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];
      
      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const totalPages = Math.ceil(processedProducts.length / itemsPerPage);
  const paginatedProducts = processedProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (!user || (user.role !== 'Admin' && user.role !== 'Manager')) {
    return null;
  }

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/menu" />

      {/* Status Toast */}
      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      {/* Modals */}
      <ProductModal 
        isOpen={isProductModalOpen} 
        onClose={() => { setProductModalOpen(false); setSelectedProduct(null); }}
        onSave={() => { fetchProducts(); showStatus('success', 'Product saved successfully!'); }}
        product={selectedProduct}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setSelectedProduct(null); }}
        onConfirm={() => { setDeleteModalOpen(false); setSelectedProduct(null); fetchProducts(); showStatus('success', 'Product removed/disabled'); }}
        product={selectedProduct}
        isAdmin={user.role === 'Admin'}
      />

      <StockAdjustModal
        isOpen={isStockModalOpen}
        onClose={() => { setStockModalOpen(false); setSelectedProduct(null); }}
        onSave={() => { setStockModalOpen(false); setSelectedProduct(null); fetchProducts(); showStatus('success', 'Stock adjusted successfully'); }}
        product={selectedProduct}
      />
      
      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative overflow-y-auto scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Menu Management</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">{products.length} Items in catalog</p>
            </div>
            
            <button 
              onClick={() => { setSelectedProduct(null); setProductModalOpen(true); }}
              className="bg-[#6F4E37] text-white px-5 py-3 md:py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-[#553722] transition-all shadow-lg shadow-[#6F4E37]/20 whitespace-nowrap w-full md:w-auto active:scale-95"
            >
              <Plus size={18} />
              Add New Product
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 items-center">
            <div className="relative w-full lg:flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by name or barcode..." 
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 sm:flex-none sm:min-w-[160px]">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <select
                  value={categoryFilter}
                  onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-11 pr-8 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all appearance-none"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                   <ChevronDown size={14} />
                </div>
              </div>

              {(searchTerm || categoryFilter !== 'All') && (
                <button 
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-3 text-gray-400 hover:text-red-500 font-bold text-sm transition-colors"
                >
                  <XCircle size={16} /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <div className="bg-[#6F4E37] p-3 rounded-2xl flex justify-between items-center shadow-lg shadow-[#6F4E37]/20 animate-slideDown">
               <div className="flex items-center gap-3 px-3">
                 <span className="bg-white text-[#6F4E37] w-6 h-6 rounded-full flex items-center justify-center text-xs font-black">{selectedIds.length}</span>
                 <span className="text-sm font-bold text-white">items selected</span>
               </div>
               <button 
                 onClick={handleBulkDelete}
                 className="px-4 py-2 bg-white/10 text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-white/20 transition-colors"
               >
                 <Trash2 size={14} /> Bulk Delete
               </button>
            </div>
          )}

          {/* Table Container */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="p-4 w-12 text-center">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.length === processedProducts.length && processedProducts.length > 0}
                        onChange={() => toggleSelectAll(processedProducts)}
                        className="w-4 h-4 rounded border-gray-300 text-[#6F4E37] focus:ring-[#6F4E37]"
                      />
                    </th>
                    <th 
                      className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722] transition-colors"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center gap-1">
                        Product {sortField === 'name' && (sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                    <th 
                      className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722] transition-colors text-right"
                      onClick={() => handleSort('price')}
                    >
                      <div className="flex items-center gap-1 justify-end">
                        Price {sortField === 'price' && (sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th 
                      className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722] transition-colors text-center"
                      onClick={() => handleSort('stock')}
                    >
                      <div className="flex items-center gap-1 justify-center">
                        Stock {sortField === 'stock' && (sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                    <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center">
                        <div className="w-8 h-8 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Loading catalog...</p>
                      </td>
                    </tr>
                  ) : paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center opacity-40">
                         <Package size={40} className="mx-auto mb-3 text-gray-400" />
                         <p className="text-xs font-black text-gray-500 uppercase tracking-widest">No products found</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map(product => (
                      <tr key={product.product_id} className={`hover:bg-gray-50/50 transition-colors group ${product.is_active === 0 ? 'bg-gray-50/30' : ''}`}>
                        <td className="p-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={selectedIds.includes(product.product_id)}
                            onChange={() => toggleSelect(product.product_id)}
                            className="w-4 h-4 rounded border-gray-300 text-[#6F4E37] focus:ring-[#6F4E37]"
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 relative">
                              <img src={product.image || '/images/espresso.jpg'} alt={product.name} className={`w-full h-full object-cover ${product.is_active === 0 ? 'grayscale opacity-50' : ''}`} />
                            </div>
                            <div>
                              <p className={`font-black text-sm mb-0.5 ${product.is_active === 0 ? 'text-gray-400' : 'text-[#553722]'}`}>{product.name}</p>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{product.barcode || 'NO BARCODE'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="inline-block px-2.5 py-1 bg-gray-100 rounded-lg text-[10px] font-black text-gray-500 uppercase tracking-widest">
                            {product.category}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <p className={`font-black text-sm ${product.is_active === 0 ? 'text-gray-400' : 'text-[#6F4E37]'}`}>GH₵ {product.price.toFixed(2)}</p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className={`px-3 py-1 rounded-full text-xs font-black flex items-center gap-1.5 ${
                              product.stock <= 5 ? 'bg-red-50 text-red-600' : 
                              product.stock <= 15 ? 'bg-yellow-50 text-yellow-600' : 
                              'bg-green-50 text-green-600'
                            }`}>
                              <Package size={12} />
                              {product.stock}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                           <button 
                             onClick={() => handleToggleStatus(product.product_id, product.is_active ?? 1)}
                             className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                               product.is_active === 0 
                                ? 'bg-gray-100 text-gray-400 hover:bg-gray-200' 
                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                             }`}
                           >
                             {product.is_active === 0 ? <EyeOff size={12} /> : <Eye size={12} />}
                             {product.is_active === 0 ? 'Disabled' : 'Active'}
                           </button>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              title="Adjust Stock"
                              onClick={() => { setSelectedProduct(product); setStockModalOpen(true); }}
                              className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-colors"
                            >
                              <PackagePlus size={18} />
                            </button>
                            <button 
                              title="Edit"
                              onClick={() => { setSelectedProduct(product); setProductModalOpen(true); }}
                              className="p-2 text-gray-400 hover:text-[#6F4E37] hover:bg-[#6F4E37]/10 rounded-xl transition-colors"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              title="Delete"
                              onClick={() => { setSelectedProduct(product); setDeleteModalOpen(true); }}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {!loading && processedProducts.length > 0 && (
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rows per page:</span>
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
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-black text-gray-500 disabled:opacity-50 hover:bg-gray-100 transition-colors"
                  >
                    Prev
                  </button>
                  <span className="px-3 py-1.5 text-xs font-black text-gray-600">
                    {currentPage} / {totalPages || 1}
                  </span>
                  <button 
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-black text-gray-500 disabled:opacity-50 hover:bg-gray-100 transition-colors"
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

export default MenuManagement;
