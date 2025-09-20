export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone: string;
  address: string;
  joinedDate: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  score: number;
  source: string;
  value: number;
  createdAt: string;
  lastActivity?: string;
  notes?: string;
  tags?: string[];
}

export interface Activity {
  id: string;
  leadId: string;
  type: 'call' | 'email' | 'meeting' | 'note';
  description: string;
  createdAt: string;
  createdBy: string;
}

export interface AIInsight {
  id: string;
  leadId: string;
  type: 'suggestion' | 'warning' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  image: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  products: OrderItem[];
  createdAt: string;
  shippingAddress: string;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';