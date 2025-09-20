import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Product, Order, User, Lead, Activity, AIInsight } from '../types';
import aiService from '../services/aiService';

interface AppState {
  user: User;
  leads: Lead[];
  activities: Activity[];
  aiInsights: AIInsight[];
  realTimeInsights: any[];
  products: Product[];
  orders: Order[];
  loading: boolean;
  error: string | null;
}

interface AppAction {
  type: string;
  payload?: any;
}

const initialState: AppState = {
  user: {
    id: '1',
    name: 'Maykon Silva',
    email: 'maykonsilva60@gmail.com',
    avatar: '/avatar.jpeg',
    phone: '+1 555-123-4567',
    address: 'New York, NY',
    joinedDate: '2023-01-15'
  },
  leads: [
    {
      id: 'LEAD-001',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@coverpin.com',
      company: 'Cover Pin',
      phone: '+1 555-234-5678',
      status: 'qualified',
      score: 85,
      source: 'Website',
      value: 25000,
      createdAt: '2024-01-15',
      lastActivity: '2024-01-16',
      notes: 'Interested in enterprise solution. Decision maker confirmed.',
      tags: ['enterprise', 'high-value', 'decision-maker']
    },
    {
      id: 'LEAD-002',
      name: 'Michael Chen',
      email: 'mchen@coverpin.com',
      company: 'Cover Pin',
      phone: '+1 555-345-6789',
      status: 'contacted',
      score: 72,
      source: 'LinkedIn',
      value: 15000,
      createdAt: '2024-01-14',
      lastActivity: '2024-01-15',
      notes: 'Responded to initial outreach. Scheduled demo for next week.',
      tags: ['startup', 'demo-scheduled']
    },
    {
      id: 'LEAD-003',
      name: 'Emily Rodriguez',
      email: 'emily.r@coverpin.com',
      company: 'Cover Pin',
      phone: '+1 555-456-7890',
      status: 'proposal',
      score: 91,
      source: 'Referral',
      value: 45000,
      createdAt: '2024-01-12',
      lastActivity: '2024-01-16',
      notes: 'Proposal sent. Waiting for board approval. Very positive feedback.',
      tags: ['enterprise', 'proposal-sent', 'board-approval']
    },
    {
      id: 'LEAD-004',
      name: 'David Kim',
      email: 'dkim@coverpin.com',
      company: 'Cover Pin',
      status: 'new',
      score: 45,
      source: 'Cold Email',
      value: 8000,
      createdAt: '2024-01-16',
      notes: 'New lead from cold outreach campaign.',
      tags: ['cold-outreach']
    },
    {
      id: 'LEAD-005',
      name: 'Lisa Thompson',
      email: 'lisa@coverpin.com',
      company: 'Cover Pin',
      phone: '+1 555-567-8901',
      status: 'won',
      score: 95,
      source: 'Trade Show',
      value: 35000,
      createdAt: '2024-01-10',
      lastActivity: '2024-01-15',
      notes: 'Deal closed! Contract signed for annual subscription.',
      tags: ['closed-won', 'annual-contract']
    },
    {
      id: 'LEAD-006',
      name: 'Robert Wilson',
      email: 'rwilson@coverpin.com',
      company: 'Cover Pin',
      status: 'lost',
      score: 30,
      source: 'Website',
      value: 12000,
      createdAt: '2024-01-08',
      lastActivity: '2024-01-14',
      notes: 'Decided to go with competitor. Price was main concern.',
      tags: ['lost-to-competitor', 'price-sensitive']
    }
  ],
  activities: [
    {
      id: 'ACT-001',
      leadId: 'LEAD-001',
      type: 'call',
      description: 'Discovery call completed. Identified key pain points and budget.',
      createdAt: '2024-01-16T10:30:00Z',
      createdBy: 'Maykon Silva'
    },
    {
      id: 'ACT-002',
      leadId: 'LEAD-002',
      type: 'email',
      description: 'Sent demo invitation and calendar link.',
      createdAt: '2024-01-15T14:20:00Z',
      createdBy: 'Maykon Silva'
    },
    {
      id: 'ACT-003',
      leadId: 'LEAD-003',
      type: 'meeting',
      description: 'Proposal presentation meeting with stakeholders.',
      createdAt: '2024-01-16T09:00:00Z',
      createdBy: 'Maykon Silva'
    }
  ],
  aiInsights: [],
  realTimeInsights: [],
  products: [
    {
      id: '1',
      name: 'Enterprise Software License',
      price: 2999.99,
      stock: 45,
      category: 'Software',
      description: 'Premium enterprise software solution',
      image: 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400',
      status: 'active',
      createdAt: '2024-01-10'
    },
    {
      id: '2',
      name: 'Professional Services Package',
      price: 3499.99,
      stock: 12,
      category: 'Services',
      description: 'Comprehensive professional services package',
      image: 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg?auto=compress&cs=tinysrgb&w=400',
      status: 'active',
      createdAt: '2024-01-08'
    },
    {
      id: '3',
      name: 'Cadeira Gamer Pro',
      price: 899.99,
      stock: 8,
      category: 'Móveis',
      description: 'Cadeira ergonômica para gamers',
      image: 'https://images.pexels.com/photos/4065183/pexels-photo-4065183.jpeg?auto=compress&cs=tinysrgb&w=400',
      status: 'active',
      createdAt: '2024-01-05'
    },
    {
      id: '4',
      name: 'Fone Bluetooth',
      price: 299.99,
      stock: 0,
      category: 'Eletrônicos',
      description: 'Fone sem fio com cancelamento de ruído',
      image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=400',
      status: 'inactive',
      createdAt: '2024-01-03'
    }
  ],
  orders: [
    {
      id: 'ORD-001',
      customerName: 'Lisa Thompson',
      customerEmail: 'lisa@coverpin.com',
      total: 2999.99,
      status: 'completed',
      products: [{ productId: '1', quantity: 1, price: 2999.99 }],
      createdAt: '2024-01-15',
      shippingAddress: '123 Innovation Drive, Tech City, CA'
    },
    {
      id: 'ORD-002',
      customerName: 'Pedro Costa',
      customerEmail: 'pedro@exemplo.com',
      total: 4399.98,
      status: 'processing',
      products: [
        { productId: '2', quantity: 1, price: 3499.99 },
        { productId: '3', quantity: 1, price: 899.99 }
      ],
      createdAt: '2024-01-14',
      shippingAddress: 'Av. Paulista, 456 - São Paulo, SP'
    },
    {
      id: 'ORD-003',
      customerName: 'Ana Oliveira',
      customerEmail: 'ana@exemplo.com',
      total: 899.99,
      status: 'pending',
      products: [{ productId: '3', quantity: 1, price: 899.99 }],
      createdAt: '2024-01-13',
      shippingAddress: 'Rua do Comércio, 789 - Rio de Janeiro, RJ'
    },
    {
      id: 'ORD-004',
      customerName: 'Carlos Lima',
      customerEmail: 'carlos@exemplo.com',
      total: 599.98,
      status: 'cancelled',
      products: [{ productId: '4', quantity: 2, price: 299.99 }],
      createdAt: '2024-01-12',
      shippingAddress: 'Praça Central, 321 - Belo Horizonte, MG'
    }
  ],
  loading: false,
  error: null
};

// Initialize AI insights
initialState.aiInsights = aiService.generateInsights(initialState.leads);
initialState.realTimeInsights = initialState.aiInsights;

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_LEAD':
      const newLeads = [...state.leads, { ...action.payload, id: `LEAD-${Date.now()}` }];
      return { 
        ...state, 
        leads: newLeads,
        aiInsights: aiService.generateInsights(newLeads),
        realTimeInsights: aiService.generateInsights(newLeads)
      };
    case 'UPDATE_LEAD':
      const updatedLeads = state.leads.map(lead =>
        lead.id === action.payload.id ? action.payload : lead
      );
      return {
        ...state,
        leads: updatedLeads,
        aiInsights: aiService.generateInsights(updatedLeads),
        realTimeInsights: aiService.generateInsights(updatedLeads)
      };
    case 'DELETE_LEAD':
      const filteredLeads = state.leads.filter(lead => lead.id !== action.payload);
      return {
        ...state,
        leads: filteredLeads,
        aiInsights: aiService.generateInsights(filteredLeads),
        realTimeInsights: aiService.generateInsights(filteredLeads)
      };
    case 'REFRESH_AI_INSIGHTS':
      return {
        ...state,
        aiInsights: aiService.generateInsights(state.leads),
        realTimeInsights: aiService.generateInsights(state.leads)
      };
    case 'ADD_ACTIVITY':
      return {
        ...state,
        activities: [...state.activities, { ...action.payload, id: `ACT-${Date.now()}` }],
        aiInsights: aiService.generateInsights(state.leads),
        realTimeInsights: aiService.generateInsights(state.leads)
      };
    case 'ADD_PRODUCT':
      return { 
        ...state, 
        products: [...state.products, { ...action.payload, id: Date.now().toString() }] 
      };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(product =>
          product.id === action.payload.id ? action.payload : product
        )
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(product => product.id !== action.payload)
      };
    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.id === action.payload.orderId 
            ? { ...order, status: action.payload.status }
            : order
        )
      };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'UPDATE_REAL_TIME_INSIGHTS':
      return { ...state, realTimeInsights: action.payload };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};