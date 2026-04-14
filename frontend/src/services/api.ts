const API_BASE_URL = 'http://127.0.0.1:5001/api';

export const api = {
  async getProducts() {
    const response = await fetch(`${API_BASE_URL}/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  async createProduct(productData: any) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to create product');
    return data;
  },

  async updateProduct(id: number, productData: any) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update product');
    return data;
  },

  async deleteProduct(id: number) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to delete product');
    return data;
  },

  async adjustStock(id: number, adjustment: number, reason: string = 'Correction', notes: string = '') {
    const response = await fetch(`${API_BASE_URL}/products/${id}/stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adjustment, reason, notes }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to adjust stock');
    return data;
  },

  async toggleProductStatus(id: number, is_active: number) {
    const response = await fetch(`${API_BASE_URL}/products/${id}/toggle`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update status');
    return data;
  },

  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to upload image');
    return data;
  },

  async uploadLogo(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE_URL}/upload/logo`, {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to upload logo');
    return data;
  },

  async login(credentials: any) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  async createSale(saleData: any) {
    const response = await fetch(`${API_BASE_URL}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Sale failed');
    return data;
  },

  async getCustomers(params: Record<string, any> = {}) {
    const filteredParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v != null && v !== ''));
    const queryString = new URLSearchParams(filteredParams).toString();
    const url = `${API_BASE_URL}/customers${queryString ? `?${queryString}` : ''}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch customers');
    return response.json();
  },

  async addCustomer(customerData: any) {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to add customer');
    return data;
  },

  async getCustomer(id: number) {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`);
    if (!response.ok) throw new Error('Failed to fetch customer');
    return response.json();
  },

  async updateCustomer(id: number, customerData: any) {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update customer');
    return data;
  },

  getAuthHeader: () => {
    const userStr = localStorage.getItem('user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    return { 'X-User-Role': userObj?.role || '' };
  },

  async addUser(userData: any) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...api.getAuthHeader() },
      body: JSON.stringify(userData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to add user');
    return data;
  },

  async updateUser(id: number, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...api.getAuthHeader() },
      body: JSON.stringify(userData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update user');
    return data;
  },

  async getUsers() {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: api.getAuthHeader()
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },

  async deleteUser(id: number) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: api.getAuthHeader()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to delete user');
    return data;
  },

  async getCustomerPurchases(id: number) {
    const response = await fetch(`${API_BASE_URL}/customers/${id}/purchases`);
    if (!response.ok) throw new Error('Failed to fetch purchases');
    return response.json();
  },

  async adjustCustomerPoints(id: number, points: number, reason: string = 'Manual Adjustment') {
    const response = await fetch(`${API_BASE_URL}/customers/${id}/points`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points, reason }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to adjust points');
    return data;
  },

  async getPointsHistory(id: number) {
    const response = await fetch(`${API_BASE_URL}/customers/${id}/points/history`);
    if (!response.ok) throw new Error('Failed to fetch points history');
    return response.json();
  },

  async getSales(params: Record<string, string> = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_BASE_URL}/sales${queryString ? `?${queryString}` : ''}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch sales');
    return response.json();
  },

  async getSale(id: number) {
    const response = await fetch(`${API_BASE_URL}/sales/${id}`);
    if (!response.ok) throw new Error('Failed to fetch sale');
    return response.json();
  },

  async updateSaleStatus(id: number, action: 'refund' | 'cancel') {
    const response = await fetch(`${API_BASE_URL}/sales/${id}/${action}`, {
      method: 'PUT',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || `Failed to ${action} sale`);
    return data;
  },

  async processRefund(id: number, refundData: any) {
    const response = await fetch(`${API_BASE_URL}/sales/${id}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(refundData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Refund failed');
    return data;
  },

  async cancelOrder(id: number) {
    const response = await fetch(`${API_BASE_URL}/sales/${id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Cancellation failed');
    return data;
  },

  async getTodayReport(period?: string) {
    const url = period ? `${API_BASE_URL}/reports/today?period=${encodeURIComponent(period)}` : `${API_BASE_URL}/reports/today`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getWeeklyReport() {
    const response = await fetch(`${API_BASE_URL}/reports/weekly`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getTopProducts() {
    const response = await fetch(`${API_BASE_URL}/reports/top-products`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getLowStock() {
    const response = await fetch(`${API_BASE_URL}/reports/low-stock`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getCategoriesReport() {
    const response = await fetch(`${API_BASE_URL}/reports/categories`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getPromotions() {
    const response = await fetch(`${API_BASE_URL}/promotions`);
    if (!response.ok) throw new Error('Failed to fetch promotions');
    return response.json();
  },

  async createPromotion(promoData: any) {
    const response = await fetch(`${API_BASE_URL}/promotions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(promoData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to create promotion');
    return data;
  },

  async updatePromotion(id: number, promoData: any) {
    const response = await fetch(`${API_BASE_URL}/promotions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(promoData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update promotion');
    return data;
  },

  async deletePromotion(id: number) {
    const response = await fetch(`${API_BASE_URL}/promotions/${id}`, {
      method: 'DELETE',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to delete promotion');
    return data;
  },

  async togglePromotion(id: number, is_active: number) {
    const response = await fetch(`${API_BASE_URL}/promotions/${id}/toggle`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to update status');
    return data;
  },

  async validatePromotion(code: string, total: number, customer_id?: number) {
    const response = await fetch(`${API_BASE_URL}/promotions/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, total, customer_id }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Invalid promo code');
    return data;
  },

  async getAutoPromotions() {
    const response = await fetch(`${API_BASE_URL}/promotions/auto`);
    if (!response.ok) throw new Error('Failed to fetch auto promotions');
    return response.json();
  },

  async getRecentOrders() {
    const response = await fetch(`${API_BASE_URL}/reports/recent-orders`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  },

  async getSettings() {
    const response = await fetch(`${API_BASE_URL}/settings`);
    if (!response.ok) throw new Error('Failed to fetch settings');
    return response.json();
  },

  async updateSettings(settings: any) {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!response.ok) throw new Error('Failed to update settings');
    return response.json();
  },

  async getBackups() {
    const response = await fetch(`${API_BASE_URL}/backup/list`);
    if (!response.ok) throw new Error('Failed to fetch backups');
    return response.json();
  },

  async createBackup() {
    const response = await fetch(`${API_BASE_URL}/backup/create`, { method: 'POST' });
    if (!response.ok) throw new Error('Failed to create backup');
    return response.json();
  },

  async deleteBackup(filename: string) {
    const response = await fetch(`${API_BASE_URL}/backup/${filename}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete backup');
    return response.json();
  },

  async restoreBackup(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE_URL}/backup/restore`, {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Restore failed');
    return data;
  }
};
