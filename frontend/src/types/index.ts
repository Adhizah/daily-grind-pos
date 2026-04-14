export interface Product {
  product_id: number;
  name: string;
  barcode: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
  description?: string;
  sizes?: string; // JSON string e.g. "['S','M','L']" or comma separated
  default_sugar?: string;
  default_ice?: string;
  mood?: string;
  is_active?: number;
}

export interface CartItem extends Product {
  quantity: number;
  size: 'S' | 'M' | 'L';
  sugar: '0%' | '25%' | '50%' | '75%' | '100%';
  mood: 'Hot' | 'Cold';
  ice: '0%' | '30%' | '50%' | '70%' | '100%';
}

export interface User {
  user_id: number;
  username: string;
  role: string;
  full_name?: string;
  email?: string;
  phone?: string;
  is_active?: number;
}

export interface Customer {
  customer_id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  birthday?: string;
  notes?: string;
  loyalty_points: number;
  total_purchases?: number;
  last_visit?: string;
}

export interface SaleItem {
  id: number;
  qty: number;
  price: number;
}

export interface SaleData {
  user_id: number;
  customer_id?: number;
  customer_name?: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  points_redeemed?: number;
  payment_method: 'Cash' | 'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card';
  payment_details?: {
    provider?: string;
    phone?: string;
    transaction_id?: string;
    card_last_4?: string;
    cash_given?: number;
    change?: number;
  };
  items: SaleItem[];
}

export interface Sale {
  sale_id: number;
  date: string;
  user_id: number;
  cashier_name?: string;
  customer_name?: string;
  subtotal: number;
  tax: number;
  discount: number;
  total_amount: number;
  payment_method: string;
  payment_details?: string;
  status: string;
  items_count?: number;
}

export interface OrderItem {
  sale_item_id: number;
  sale_id: number;
  product_id: number;
  quantity: number;
  price_at_sale: number;
  name: string;
  image?: string;
  sizes?: string;
}
