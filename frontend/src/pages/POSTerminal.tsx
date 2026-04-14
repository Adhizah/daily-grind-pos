
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, Trash2, AlertCircle, CheckCircle2, ShoppingBag, X } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import CategoryList from '../components/CategoryList';
import ProductCard from '../components/ProductCard';
import CartItem from '../components/CartItem';
import BillSummary from '../components/BillSummary';
import ReceiptModal from '../components/ReceiptModal';
import CustomerSelection from '../components/CustomerSelection';
import AddToCartModal from '../components/AddToCartModal';

import { api } from '../services/api';
import { Product, CartItem as CartItemType, Customer } from '../types';
import { useAuth } from '../context/AuthContext';

const POSTerminal: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [pointsRedeemed, setPointsRedeemed] = useState<number>(0);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState<any>(null);
  const [autoPromos, setAutoPromos] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});

  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [lastSaleId, setLastSaleId] = useState<number | undefined>();
  const [lastPaymentMethod, setLastPaymentMethod] = useState<string>('Cash');
  const [lastPaymentDetails, setLastPaymentDetails] = useState<any>();
  const [completedCart, setCompletedCart] = useState<CartItemType[]>([]);
  const [completedTotals, setCompletedTotals] = useState({ subtotal: 0, tax: 0, discount: 0, total: 0, pointsRedeemed: 0 });
  const [completedCustomer, setCompletedCustomer] = useState<Customer | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Derived Values
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const pointsDiscount = (pointsRedeemed / 100) * 5;
  const totalDiscount = discountAmount + pointsDiscount + promoDiscount;
  
  const taxRate = parseFloat(settings.tax_rate || '10') / 100;
  const isTaxInclusive = settings.tax_inclusive === '1';
  
  let tax = 0;
  let total = 0;
  
  if (isTaxInclusive) {
    total = Math.max(0, subtotal - totalDiscount);
    tax = total * (taxRate / (1 + taxRate));
  } else {
    const taxableAmount = Math.max(0, subtotal - totalDiscount);
    tax = taxableAmount * taxRate;
    total = taxableAmount + tax;
  }

  // Helpers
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

  const fetchSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (err) {
      console.error('Failed to load settings');
    }
  };

  const fetchAutoPromos = async () => {
    try {
      const data = await api.getAutoPromotions();
      setAutoPromos(data);
    } catch (err) {
      console.error('Failed to load auto promos');
    }
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const applyPromotion = (promo: any) => {
    let discount = 0;
    if (promo.discount_type === 'Percentage') {
      discount = subtotal * (promo.discount_value / 100);
    } else if (promo.discount_type === 'Fixed') {
      discount = promo.discount_value;
    } else if (promo.discount_type === 'BuyXGetY') {
      const buyX = promo.buy_qty || 1;
      const getY = promo.get_qty || 1;
      
      let eligibleItems = cart;
      if (promo.applicable_type === 'Category') {
        const cat = JSON.parse(promo.applicable_items)[0];
        eligibleItems = cart.filter(item => item.category === cat);
      } else if (promo.applicable_type === 'Product') {
        const prodId = parseInt(JSON.parse(promo.applicable_items)[0]);
        eligibleItems = cart.filter(item => item.product_id === prodId);
      }
      
      const totalEligibleQty = eligibleItems.reduce((acc, item) => acc + item.quantity, 0);
      if (totalEligibleQty >= buyX) {
        const avgPrice = eligibleItems.reduce((acc, item) => acc + (item.price * item.quantity), 0) / totalEligibleQty;
        const setsOfPromo = Math.floor(totalEligibleQty / (buyX + getY));
        discount = setsOfPromo * getY * avgPrice;
      }
    }
    setAppliedPromo(promo);
    setPromoDiscount(discount);
  };

  const checkAutoPromos = () => {
    if (appliedPromo && !appliedPromo.auto_apply) return;

    const validAutoPromo = autoPromos.find(p => {
      if (subtotal < p.min_purchase) return false;
      if (p.eligibility === 'Loyalty Members' && !selectedCustomer) return false;
      
      if (p.applicable_type === 'Category') {
        const cat = JSON.parse(p.applicable_items)[0];
        return cart.some(item => item.category === cat);
      } else if (p.applicable_type === 'Product') {
        const prodId = parseInt(JSON.parse(p.applicable_items)[0]);
        return cart.some(item => item.product_id === prodId);
      }
      return true;
    });

    if (validAutoPromo) {
      applyPromotion(validAutoPromo);
    } else if (appliedPromo?.auto_apply) {
      setAppliedPromo(null);
      setPromoDiscount(0);
    }
  };

  const handleApplyPromo = async (code: string) => {
    if (!code) {
      setAppliedPromo(null);
      setPromoDiscount(0);
      return;
    }
    try {
      const res = await api.validatePromotion(code, subtotal, selectedCustomer?.customer_id);
      if (res.success) {
        applyPromotion(res.promotion);
        showStatus('success', `Promo "${res.promotion.name}" applied!`);
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleProductSelect = (product: Product) => {
    if (['Hot Coffee', 'Iced Coffee', 'Frappes'].includes(product.category || '')) {
      setSelectedProduct(product);
      setIsAddModalOpen(true);
    } else {
      addToCart({ ...product, quantity: 1, size: 'M', sugar: '50%', ice: '70%', mood: 'Hot' });
    }
  };

  const addToCart = (newItem: CartItemType) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => 
          item.product_id === newItem.product_id && 
          item.size === newItem.size && 
          item.sugar === newItem.sugar && 
          item.mood === newItem.mood &&
          item.ice === newItem.ice
      );
      if (existingIndex > -1) {
        const newCart = [...prev];
        newCart[existingIndex].quantity += 1;
        return newCart;
      }
      return [...prev, newItem];
    });
  };

  const updateQuantity = (id: number, delta: number, size: string, sugar: string, mood: string, ice: string) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product_id === id && item.size === size && item.sugar === sugar && item.mood === mood && item.ice === ice) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: number, size: string, sugar: string, mood: string, ice: string) => {
    setCart((prev) => prev.filter((item) => !(item.product_id === id && item.size === size && item.sugar === sugar && item.mood === mood && item.ice === ice)));
  };

  const clearCart = () => {
    if (cart.length > 0 && window.confirm('Clear all items from bill?')) {
      setCart([]);
      setDiscountAmount(0);
      setPromoDiscount(0);
      setAppliedPromo(null);
      setSelectedCustomer(null);
    }
  };

  const handleApplyDiscount = (type: 'percent' | 'fixed', value: number) => {
    if (type === 'percent') {
      setDiscountAmount(subtotal * (value / 100));
    } else {
      setDiscountAmount(value);
    }
  };

  const handleCheckout = async (paymentMethod: string, paymentDetails?: any) => {
    if (!user) return;
    if (isOffline) {
      showStatus('error', 'Cannot process checkout while offline.');
      return;
    }

    const processBackendSale = async (finalPaymentDetails: any = paymentDetails) => {
      try {
        const saleData = {
          user_id: user.user_id,
          customer_id: selectedCustomer?.customer_id,
          customer_name: selectedCustomer?.name || 'Walk-in Customer',
          subtotal,
          tax,
          discount: totalDiscount,
          total,
          points_redeemed: pointsRedeemed,
          payment_method: paymentMethod,
          payment_details: finalPaymentDetails,
          items: cart.map(item => ({ id: item.product_id, qty: item.quantity, price: item.price }))
        };
        const result = await api.createSale(saleData);
        if (result.success) {
          setCompletedCart([...cart]);
          setCompletedTotals({ subtotal, tax, discount: totalDiscount, total, pointsRedeemed });
          setLastSaleId(result.sale_id);
          setLastPaymentMethod(paymentMethod);
          setLastPaymentDetails(finalPaymentDetails);
          setIsReceiptOpen(true);
          setCart([]);
          setDiscountAmount(0);
          setPromoDiscount(0);
          setAppliedPromo(null);
          setPointsRedeemed(0);
          setSelectedCustomer(null);
          fetchProducts(); 
          showStatus('success', `Sale #${result.sale_id} completed!`);
        }
      } catch (err: any) {
        showStatus('error', err.message || 'Checkout failed');
      }
    };

    if (paymentMethod === 'Card' || paymentMethod === 'Mobile Money') {
      const handler = (window as any).PaystackPop?.setup({
        key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
        email: selectedCustomer?.email || 'guest@dailygrind.com',
        amount: Math.round(total * 100), // amount in pesewas
        currency: 'GHS',
        ref: '' + Math.floor((Math.random() * 1000000000) + 1),
        callback: function(response: any) {
          // Add reference to payment details
          const finalDetails = {
            ...paymentDetails,
            reference: response.reference,
            transaction_id: response.transaction
          };
          processBackendSale(finalDetails);
        },
        onClose: function(){
          showStatus('error', 'Payment cancelled by user.');
        }
      });
      if (handler) {
        handler.openIframe();
      } else {
        showStatus('error', 'Paystack SDK not loaded.');
      }
    } else {
      processBackendSale();
    }
  };

  // Effects
  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts();
    fetchSettings();
    fetchAutoPromos();
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, navigate]);

  useEffect(() => { checkAutoPromos(); }, [cart, subtotal, selectedCustomer, autoPromos]);
  useEffect(() => { setPointsRedeemed(0); }, [selectedCustomer]);

  const filteredProducts = products.filter((p) => {
    if (p.is_active === 0) return false;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.barcode && p.barcode.includes(searchTerm));
    const matchesCategory = selectedCategory === 'All' || (p.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden">
      <Sidebar activePath="/pos" />

      {(status || isOffline) && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          isOffline ? 'text-orange-500' : (status?.type === 'success' ? 'text-green-600' : 'text-red-600')
        }`}>
          {isOffline ? <AlertCircle size={20} /> : (status?.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />)}
          <span className="font-black text-[13px]">{isOffline ? 'You are offline.' : status?.message}</span>
        </div>
      )}

      <AddToCartModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} product={selectedProduct} onAddToCart={addToCart} />

      <ReceiptModal 
        isOpen={isReceiptOpen} onClose={() => setIsReceiptOpen(false)} cart={completedCart}
        subtotal={completedTotals.subtotal} tax={completedTotals.tax} discount={completedTotals.discount}
        total={completedTotals.total} user={user} customer={completedCustomer} saleId={lastSaleId}
        paymentMethod={lastPaymentMethod} paymentDetails={lastPaymentDetails}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full pl-0 pb-16 md:pl-20 md:pb-0 print:hidden">
        <main className="flex-1 flex flex-col h-full overflow-hidden p-4 md:p-6 lg:p-8">
          <header className="flex flex-col-reverse md:flex-row justify-between items-center md:items-start lg:items-center gap-4 mb-6 w-full">
            <div className="relative w-full md:max-w-md group">
              <input
                ref={searchInputRef} type="text" placeholder="Search by Name or Barcode..." value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const match = products.find(p => p.barcode === searchTerm);
                    if (match) { handleProductSelect(match); setSearchTerm(''); showStatus('success', 'Added via barcode'); }
                    else showStatus('error', 'Barcode not found');
                  }
                }}
                className="w-full bg-white border-2 border-transparent rounded-2xl py-3 pl-12 pr-4 shadow-sm focus:border-[#6F4E37] outline-none transition-all font-medium text-gray-700 text-sm md:text-base"
              />
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsCartOpen(true)}
                className="lg:hidden relative p-3 bg-white rounded-2xl shadow-sm border border-gray-50 text-[#6F4E37]"
              >
                <ShoppingBag size={20} />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shadow-sm">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-3 bg-white p-2 pr-4 rounded-2xl shadow-sm border border-gray-50">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#6F4E37]/10 flex items-center justify-center text-[#6F4E37] font-black">{user?.username?.charAt(0).toUpperCase() || 'U'}</div>
                <div className="text-left flex flex-col justify-center">
                  <p className="text-xs md:text-sm font-black text-gray-800 leading-tight">{user?.username || 'Guest'}</p>
                  <p className="text-[9px] md:text-[10px] text-gray-400 font-bold uppercase">{user?.role || 'Staff'}</p>
                </div>
              </div>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto scrollbar-hide pr-2">
            <CategoryList selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
            <section className="mt-6 md:mt-8">
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-lg md:text-xl font-black text-[#553722]">Coffee Menu</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{filteredProducts.length} items found</p>
              </div>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-20"><div className="w-12 h-12 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mb-4"></div><p className="font-black text-xs uppercase text-[#6F4E37]">Loading...</p></div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                  {filteredProducts.map((product) => <ProductCard key={product.product_id} product={product} onAddToCart={handleProductSelect} />)}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <aside className={`fixed lg:static inset-y-0 right-0 w-[85%] sm:w-80 lg:w-96 bg-white border-l border-gray-100 flex flex-col h-full shadow-2xl z-[200] transition-transform duration-300 print:hidden ${isCartOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 md:p-6 flex justify-between items-center border-b border-gray-50 flex-shrink-0">
          <div><h2 className="text-lg md:text-xl font-black text-[#553722] mb-0.5">Bills</h2><p className="text-[9px] font-black text-gray-400 uppercase">Order #DG-{new Date().getTime().toString().slice(-4)}</p></div>
          <div className="flex gap-2">
            <button onClick={clearCart} disabled={cart.length === 0} className="p-2.5 bg-gray-50 text-gray-400 rounded-2xl hover:text-red-500 disabled:opacity-0"><Trash2 size={18} /></button>
            <button onClick={() => setIsCartOpen(false)} className="lg:hidden p-2.5 bg-gray-50 text-gray-400 rounded-2xl"><X size={18} /></button>
          </div>
        </div>
        <CustomerSelection onSelectCustomer={setSelectedCustomer} selectedCustomer={selectedCustomer} />
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 scrollbar-hide">
          {cart.map((item) => (
            <CartItem key={`${item.product_id}-${item.size}-${item.sugar}-${item.mood}-${item.ice}`} item={item} onUpdateQuantity={updateQuantity} onRemove={removeFromCart} />
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-10">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4"><Coffee size={28} className="text-gray-200" /></div>
              <p className="font-black text-gray-300 uppercase text-[10px]">Your cart is empty</p>
            </div>
          )}
        </div>
        <div className="flex-shrink-0 flex flex-col max-h-[40vh]">
          <BillSummary 
            subtotal={subtotal} tax={tax} discount={totalDiscount} total={total}
            onCheckout={handleCheckout} disabled={cart.length === 0}
            onApplyDiscount={handleApplyDiscount} isAdminOrManager={user?.role === 'Admin' || user?.role === 'Manager'}
            customerPoints={selectedCustomer?.loyalty_points} pointsRedeemed={pointsRedeemed}
            onRedeemPoints={setPointsRedeemed} onApplyPromo={handleApplyPromo} appliedPromo={appliedPromo?.code}
          />
        </div>
      </aside>
    </div>
  );
};

export default POSTerminal;
