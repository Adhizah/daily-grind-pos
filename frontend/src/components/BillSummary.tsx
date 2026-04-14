import React, { useState, useEffect } from 'react';
import { CreditCard, Banknote, Smartphone, Printer, Percent, CheckCircle2, AlertCircle, Tag, X } from 'lucide-react';

interface BillSummaryProps {
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  onCheckout: (paymentMethod: any, details?: any) => void;
  disabled: boolean;
  onApplyDiscount: (type: 'percent' | 'fixed', value: number) => void;
  isAdminOrManager: boolean;
  customerPoints?: number;
  pointsRedeemed?: number;
  onRedeemPoints?: (points: number) => void;
  onApplyPromo?: (code: string) => Promise<void>;
  appliedPromo?: string | null;
}

type PaymentMethod = 'Cash' | 'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card';

const BillSummary: React.FC<BillSummaryProps> = ({ 
  subtotal, 
  tax, 
  discount,
  total, 
  onCheckout, 
  disabled,
  onApplyDiscount,
  isAdminOrManager,
  customerPoints = 0,
  pointsRedeemed = 0,
  onRedeemPoints,
  onApplyPromo,
  appliedPromo
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [cashGiven, setCashGiven] = useState<string>('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState<string>('');
  const [showDiscount, setShowDiscount] = useState(false);

  // MoMo States
  const [phoneNumber, setPhoneNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isRequestingPayment, setIsRequestingPayment] = useState(false);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  // Card States
  const [cardLast4, setCardLast4] = useState('');
  const [isCardPresent, setIsCardPresent] = useState(true);

  // Promo States
  const [promoCode, setPromoCode] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  useEffect(() => {
    setPhoneNumber('');
    setTransactionId('');
    setIsRequestingPayment(false);
    setIsPaymentConfirmed(false);
    setPhoneError('');
    setCardLast4('');
  }, [paymentMethod]);

  const validateGhanaPhone = (number: string) => {
    const mtnPrefixes = ['024', '054', '055', '056', '059'];
    const telecelPrefixes = ['020', '050', '057'];
    const airtelTigoPrefixes = ['024', '054', '059'];

    if (!/^0\d{9}$/.test(number)) {
      return "Enter valid Ghana phone number (10 digits starting with 0)";
    }

    const prefix = number.substring(0, 3);
    if (paymentMethod === 'MTN MoMo' && !mtnPrefixes.includes(prefix)) {
      return "Invalid prefix for MTN MoMo";
    }
    if (paymentMethod === 'Telecel Cash' && !telecelPrefixes.includes(prefix)) {
      return "Invalid prefix for Telecel Cash";
    }
    if (paymentMethod === 'AirtelTigo Money' && !airtelTigoPrefixes.includes(prefix)) {
      return "Invalid prefix for AirtelTigo Money";
    }

    return "";
  };

  const handleApplyDiscount = () => {
    const val = parseFloat(discountValue);
    if (!isNaN(val) && val > 0) {
      if (!isAdminOrManager && ((discountType === 'percent' && val > 10) || (discountType === 'fixed' && val > 5))) {
         alert('Manager approval required for this discount level.');
         return;
      }
      onApplyDiscount(discountType, val);
      setShowDiscount(false);
      setDiscountValue('');
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || !onApplyPromo) return;
    setIsApplyingPromo(true);
    try {
      await onApplyPromo(promoCode);
      setPromoCode('');
    } catch (err: any) {
      alert(err.message || 'Failed to apply promo');
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleRequestPayment = () => {
    const error = validateGhanaPhone(phoneNumber);
    if (error) {
      setPhoneError(error);
      return;
    }
    setPhoneError('');
    setIsRequestingPayment(true);
  };

  const handleCheckout = () => {
    if (paymentMethod === 'Cash') {
      const cash = parseFloat(cashGiven);
      if (!cash || cash < total) {
        alert('Please enter valid cash amount covering the total.');
        return;
      }
      onCheckout('Cash', { cash_given: cash, change: cash - total });
    } else if (['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'].includes(paymentMethod)) {
      if (!isPaymentConfirmed) {
        alert('Please confirm payment from customer first.');
        return;
      }
      if (!transactionId) {
        alert('Please enter Transaction ID.');
        return;
      }
      onCheckout(paymentMethod, { 
        provider: paymentMethod, 
        phone: phoneNumber, 
        transaction_id: transactionId 
      });
    } else if (paymentMethod === 'Card') {
      if (!cardLast4 || cardLast4.length !== 4) {
        alert('Please enter last 4 digits of the card.');
        return;
      }
      onCheckout('Card', { 
        card_last_4: cardLast4, 
        card_present: isCardPresent 
      });
    }
  };

  const change = paymentMethod === 'Cash' && parseFloat(cashGiven) >= total ? parseFloat(cashGiven) - total : 0;

  const getUssdCode = () => {
    if (paymentMethod === 'MTN MoMo') return '*170#';
    if (paymentMethod === 'Telecel Cash') return '*110#';
    if (paymentMethod === 'AirtelTigo Money') return '*110# or *223#';
    return '';
  };

  const getProviderColor = () => {
    if (paymentMethod === 'MTN MoMo') return 'bg-[#FFCC00] text-black';
    if (paymentMethod === 'Telecel Cash') return 'bg-[#E60000] text-white';
    if (paymentMethod === 'AirtelTigo Money') return 'bg-[#00529B] text-white';
    return 'bg-[#6F4E37] text-white';
  };

  return (
    <div className="flex flex-col h-full bg-gray-50/50 backdrop-blur-xl border-t border-gray-100">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scrollbar-hide">
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Subtotal</span>
            <span className="font-black text-[#553722] tracking-tight">GH₵ {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Tax (10%)</span>
            <span className="font-black text-[#553722] tracking-tight">GH₵ {tax.toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between items-center text-sm text-green-600 animate-slideDown">
              <span className="font-bold uppercase tracking-widest text-[10px]">Discount</span>
              <span className="font-black tracking-tight">-GH₵ {discount.toFixed(2)}</span>
            </div>
          )}
          <div className="pt-4 mt-2 border-t-2 border-dashed border-gray-200 flex justify-between items-end">
            <span className="font-black text-gray-400 text-lg uppercase tracking-tighter leading-none">Total</span>
            <div className="text-right">
              <span className="text-3xl md:text-4xl font-black text-[#553722] tracking-tighter leading-none">GH₵ {total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {customerPoints > 0 && onRedeemPoints && (
          <div className="flex justify-between items-center bg-orange-50 p-3 rounded-2xl border border-orange-100 mb-6">
            <div>
              <p className="text-xs font-black text-orange-600">Points: {customerPoints}</p>
              <p className="text-[9px] font-bold text-orange-400 uppercase tracking-widest">100 pts = GH₵ 5 off</p>
            </div>
            {pointsRedeemed > 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-orange-600">-{pointsRedeemed} pts</span>
                <button onClick={() => onRedeemPoints(0)} className="text-red-500 hover:bg-red-50 p-1 rounded-md text-xs font-black">X</button>
              </div>
            ) : (
              <button 
                onClick={() => onRedeemPoints(Math.floor(customerPoints / 100) * 100)} 
                disabled={customerPoints < 100 || disabled}
                className="bg-orange-500 text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-md shadow-orange-500/20 disabled:opacity-50"
              >
                Redeem All
              </button>
            )}
          </div>
        )}

        {/* Promo Code Section */}
        {appliedPromo ? (
          <div className="mb-6 bg-green-50 p-3 rounded-2xl border border-green-100 flex justify-between items-center animate-scaleIn">
             <div className="flex items-center gap-2">
                <Tag size={14} className="text-green-600" />
                <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">Promo: {appliedPromo}</span>
             </div>
             <button onClick={() => onApplyPromo?.('')} className="p-1 hover:bg-green-100 rounded-md text-green-600"><X size={14}/></button>
          </div>
        ) : (
          <div className="mb-6 flex gap-2">
             <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input 
                  type="text" 
                  placeholder="Promo Code"
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value.toUpperCase())}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs font-bold outline-none focus:border-[#6F4E37]"
                />
             </div>
             <button 
               onClick={handleApplyPromo}
               disabled={!promoCode.trim() || isApplyingPromo}
               className="bg-gray-100 text-[#6F4E37] px-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all disabled:opacity-50"
             >
               {isApplyingPromo ? '...' : 'Apply'}
             </button>
          </div>
        )}

        {!showDiscount ? (
          <button 
            onClick={() => setShowDiscount(true)} 
            disabled={disabled}
            className="w-full text-xs font-bold text-[#6F4E37] mb-6 flex justify-center items-center gap-1 hover:underline disabled:opacity-50"
          >
            <Percent size={14} /> Custom Discount
          </button>
        ) : (
          <div className="mb-6 bg-white p-3 rounded-2xl border border-gray-200 flex gap-2 animate-slideDown">
             <select 
               value={discountType} 
               onChange={e => setDiscountType(e.target.value as 'percent'|'fixed')}
               className="bg-gray-50 text-xs font-bold rounded-xl px-2 outline-none"
             >
               <option value="percent">%</option>
               <option value="fixed">GH₵</option>
             </select>
             <input 
               type="number" 
               value={discountValue}
               onChange={e => setDiscountValue(e.target.value)}
               placeholder="Amount"
               className="flex-1 bg-gray-50 text-xs font-bold rounded-xl px-3 outline-none"
             />
             <button onClick={handleApplyDiscount} className="bg-[#6F4E37] text-white px-3 rounded-xl text-xs font-black">Apply</button>
             <button onClick={() => setShowDiscount(false)} className="text-gray-400 px-2 text-xs font-black">X</button>
          </div>
        )}

        <div className="mb-6">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Payment Method</p>
          <div className="grid grid-cols-5 gap-1 md:gap-2">
            <PaymentBtn 
              icon={<Banknote size={16} />} 
              label="Cash" 
              active={paymentMethod === 'Cash'} 
              onClick={() => setPaymentMethod('Cash')}
            />
            <PaymentBtn 
              icon={<Smartphone size={16} />} 
              label="MTN" 
              active={paymentMethod === 'MTN MoMo'} 
              onClick={() => setPaymentMethod('MTN MoMo')}
              color="hover:bg-[#FFCC00]/10"
              activeColor="bg-[#FFCC00] text-black"
            />
            <PaymentBtn 
              icon={<Smartphone size={16} />} 
              label="Telecel" 
              active={paymentMethod === 'Telecel Cash'} 
              onClick={() => setPaymentMethod('Telecel Cash')}
              color="hover:bg-[#E60000]/10"
              activeColor="bg-[#E60000] text-white"
            />
            <PaymentBtn 
              icon={<Smartphone size={16} />} 
              label="Airtel" 
              active={paymentMethod === 'AirtelTigo Money'} 
              onClick={() => setPaymentMethod('AirtelTigo Money')}
              color="hover:bg-[#00529B]/10"
              activeColor="bg-[#00529B] text-white"
            />
            <PaymentBtn 
              icon={<CreditCard size={16} />} 
              label="Card" 
              active={paymentMethod === 'Card'} 
              onClick={() => setPaymentMethod('Card')}
            />
          </div>
        </div>

        {paymentMethod === 'Cash' && (
          <div className="mb-6 space-y-3">
             <div className="relative">
               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">GH₵</span>
               <input 
                 type="number" 
                 placeholder="Cash Given"
                 value={cashGiven}
                 onChange={(e) => setCashGiven(e.target.value)}
                 className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-sm font-black text-[#553722] focus:border-[#6F4E37] outline-none"
               />
             </div>
             {change > 0 && (
               <div className="flex justify-between items-center bg-green-50 text-green-700 p-3 rounded-2xl border border-green-100">
                  <span className="text-xs font-bold uppercase tracking-widest">Change</span>
                  <span className="font-black text-lg">GH₵ {change.toFixed(2)}</span>
               </div>
             )}
          </div>
        )}

        {['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'].includes(paymentMethod) && (
          <div className="mb-6 space-y-3">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Smartphone size={16} className="text-[#6F4E37]" />
                <span className="text-xs font-black text-[#553722] uppercase tracking-wider">{paymentMethod}</span>
              </div>

              <div className="relative">
                <input 
                  type="text" 
                  placeholder="0XXXXXXXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  maxLength={10}
                  className={`w-full bg-gray-50 border ${phoneError ? 'border-red-500' : 'border-gray-100'} rounded-xl py-2 px-3 text-sm font-bold outline-none focus:border-[#6F4E37]`}
                />
                {phoneError && <p className="text-[9px] text-red-500 mt-1 font-bold">{phoneError}</p>}
              </div>

              {!isRequestingPayment ? (
                <button 
                  onClick={handleRequestPayment}
                  className={`w-full py-2 rounded-xl text-xs font-black transition-all ${getProviderColor()}`}
                >
                  Request Payment
                </button>
              ) : (
                <div className="space-y-3 animate-fadeIn">
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                    <p className="text-[10px] text-blue-700 font-bold text-center">
                      Customer dials <span className="font-black underline">{getUssdCode()}</span> to pay GH₵ {total.toFixed(2)}
                    </p>
                  </div>

                  {!isPaymentConfirmed ? (
                    <button 
                      onClick={() => setIsPaymentConfirmed(true)}
                      className="w-full py-2 bg-green-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2"
                    >
                      Confirm Payment Received
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-green-600 justify-center">
                        <CheckCircle2 size={16} />
                        <span className="text-xs font-black">Payment Confirmed</span>
                      </div>
                      <input 
                        type="text" 
                        placeholder="Transaction ID"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 px-3 text-sm font-bold outline-none focus:border-[#6F4E37]"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {paymentMethod === 'Card' && (
          <div className="mb-6 space-y-3">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard size={16} className="text-[#6F4E37]" />
                <span className="text-xs font-black text-[#553722] uppercase tracking-wider">Card Payment</span>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setIsCardPresent(true)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black border-2 transition-all ${isCardPresent ? 'border-[#6F4E37] bg-[#6F4E37]/5 text-[#6F4E37]' : 'border-gray-50 text-gray-400'}`}
                >
                  Card Present
                </button>
                <button 
                  onClick={() => setIsCardPresent(false)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black border-2 transition-all ${!isCardPresent ? 'border-[#6F4E37] bg-[#6F4E37]/5 text-[#6F4E37]' : 'border-gray-50 text-gray-400'}`}
                >
                  Card Not Present
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Last 4 Digits</p>
                <input 
                  type="text" 
                  placeholder="XXXX"
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-sm font-bold outline-none focus:border-[#6F4E37]"
                />
              </div>

              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                 <AlertCircle size={14} className="text-gray-400" />
                 <p className="text-[9px] text-gray-500 font-medium">Insert/Tap card on terminal before confirming.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-white border-t border-gray-100">
        <button
          onClick={handleCheckout}
          disabled={disabled || (['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'].includes(paymentMethod) && !isPaymentConfirmed)}
          className="w-full bg-[#6F4E37] text-white py-4 md:py-5 rounded-[24px] md:rounded-[32px] font-black text-sm shadow-xl shadow-[#6F4E37]/20 flex items-center justify-center gap-3 hover:bg-[#553722] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:shadow-none"
        >
          <Printer size={20} />
          {paymentMethod === 'Cash' ? 'Complete Sale' : 'Confirm & Print Receipt'}
        </button>
      </div>
    </div>
  );
};

const PaymentBtn = ({
  icon,
  label,
  active = false,
  onClick,
  color = 'hover:bg-gray-50',
  activeColor = 'bg-[#6F4E37] text-white'
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  color?: string;
  activeColor?: string;
}) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-2 md:py-3 px-1 rounded-xl md:rounded-2xl transition-all duration-300 border-2 ${
      active
        ? `${activeColor} border-transparent shadow-lg md:-translate-y-1`
        : `bg-white border-gray-100 text-gray-400 ${color} hover:border-gray-200`
    }`}
  >
    <div className={`mb-1 p-1 rounded-lg transition-colors ${active ? 'bg-white/10' : 'bg-gray-50'}`}>
      {icon}
    </div>
    <span className="text-[8px] md:text-[9px] font-black uppercase tracking-tighter">{label}</span>
  </button>
);

export default BillSummary;
