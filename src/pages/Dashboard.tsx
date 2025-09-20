import React from 'react';
import { 
  TrendingUp, 
  Users,
  Target,
  DollarSign,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import aiService from '../services/aiService';

const Dashboard = () => {
  const { state } = useApp();
  
  // Get AI-powered insights for dashboard
  const aiInsights = aiService.generateInsights(state.leads).slice(0, 3);
  const pipelineAnalysis = aiService.analyzePipeline(state.leads);

  // Calculate lead statistics
  const totalLeads = state.leads.length;
  const qualifiedLeads = state.leads.filter(l => l.status === 'qualified' || l.status === 'proposal').length;
  const wonLeads = state.leads.filter(l => l.status === 'won').length;
  const totalRevenue = state.leads
    .filter(l => l.status === 'won')
    .reduce((sum, lead) => sum + lead.value, 0);
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads * 100).toFixed(1) : '0';
  const avgLeadScore = totalLeads > 0 ? Math.round(state.leads.reduce((sum, lead) => sum + lead.score, 0) / totalLeads) : 0;

  // Data for charts
  const pipelineData = [
    { name: 'Jan', leads: 45, revenue: 125000 },
    { name: 'Feb', leads: 38, revenue: 98000 },
    { name: 'Mar', leads: 52, revenue: 145000 },
    { name: 'Apr', leads: 41, revenue: 112000 },
    { name: 'May', leads: 48, revenue: 135000 },
    { name: 'Jun', leads: 55, revenue: 165000 },
  ];

  const leadSourceData = [
    { name: 'Website', value: 35, color: '#3B82F6' },
    { name: 'LinkedIn', value: 25, color: '#10B981' },
    { name: 'Referral', value: 20, color: '#F59E0B' },
    { name: 'Cold Email', value: 15, color: '#EF4444' },
    { name: 'Trade Show', value: 5, color: '#8B5CF6' },
  ];

  const stats = [
    {
      name: 'Total Revenue',
      value: `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      change: '+12.5%',
      changeType: 'increase' as const,
      icon: DollarSign,
      color: 'bg-success-500',
    },
    {
      name: 'Total Leads',
      value: totalLeads.toString(),
      change: `${qualifiedLeads} qualified`,
      changeType: 'neutral' as const,
      icon: Users,
      color: 'bg-primary-500',
    },
    {
      name: 'Conversion Rate',
      value: `${conversionRate}%`,
      change: `${wonLeads} won`,
      changeType: 'neutral' as const,
      icon: Target,
      color: 'bg-warning-500',
    },
    {
      name: 'Avg Lead Score',
      value: avgLeadScore.toString(),
      change: 'Out of 100',
      changeType: 'neutral' as const,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
  ];

  const recentLeads = state.leads
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);
    
  // Get high-priority leads using AI
  const highPriorityLeads = state.leads.filter(lead => {
    const analysis = aiService.analyzeLead(lead, state.leads);
    return analysis.priority === 'urgent' || analysis.priority === 'high';
  }).slice(0, 3);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'won':
        return 'bg-success-100 text-success-800';
      case 'proposal':
        return 'bg-warning-100 text-warning-800';
      case 'qualified':
        return 'bg-blue-100 text-blue-800';
      case 'contacted':
        return 'bg-purple-100 text-purple-800';
      case 'new':
        return 'bg-gray-100 text-gray-800';
      case 'lost':
        return 'bg-error-100 text-error-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'won':
        return 'Won';
      case 'proposal':
        return 'Proposal';
      case 'qualified':
        return 'Qualified';
      case 'contacted':
        return 'Contacted';
      case 'new':
        return 'New';
      case 'lost':
        return 'Lost';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {state.user.name}! 👋
            </h1>
            <p className="text-gray-600 mt-1">
              Here's your AI-powered lead pipeline overview for today.
            </p>
          </div>
          {highPriorityLeads.length > 0 && (
            <div className="bg-warning-50 border border-warning-200 rounded-lg p-3">
              <div className="flex items-center">
                <TrendingUp className="w-5 h-5 text-warning-600 mr-2" />
                <span className="text-sm font-medium text-warning-800">
                  {highPriorityLeads.length} high-priority leads need attention
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* AI Insights Banner */}
      {aiInsights.length > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-200 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center mr-3">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
                <span className="ml-2 text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                  Real-time
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {aiInsights.map((insight, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                    <h4 className="font-medium text-gray-900 text-sm mb-1">{insight.title}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">{insight.description}</p>
                    <div className="flex items-center mt-2">
                      <div className="w-12 bg-gray-200 rounded-full h-1 mr-2">
                        <div 
                          className="bg-primary-600 h-1 rounded-full" 
                          style={{ width: `${insight.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500">{Math.round(insight.confidence * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    {stat.changeType === 'increase' && (
                      <ArrowUpRight className="w-4 h-4 text-success-600 mr-1" />
                    )}
                    {stat.changeType === 'decrease' && (
                      <ArrowDownRight className="w-4 h-4 text-error-600 mr-1" />
                    )}
                    <span className={`text-sm ${
                      stat.changeType === 'increase' ? 'text-success-600' :
                      stat.changeType === 'decrease' ? 'text-error-600' :
                      'text-gray-500'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pipeline Chart */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Lead Pipeline</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pipelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                formatter={(value: any, name: string) => [
                  name === 'revenue' ? `$${value.toLocaleString()}` : value,
                  name === 'revenue' ? 'Revenue' : 'Leads'
                ]}
                labelStyle={{ color: '#666' }}
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="leads" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lead Source Distribution */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Lead Sources</h3>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center">
            <ResponsiveContainer width="100%" height={250} className="lg:flex-1">
            <PieChart>
              <Pie
                data={leadSourceData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {leadSourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => [`${value}%`, 'Percentage']}
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 lg:flex lg:justify-center gap-2 lg:gap-6 mt-4">
            {leadSourceData.map((source, index) => (
              <div key={index} className="flex items-center text-sm">
                <div 
                  className="w-3 h-3 rounded-full mr-2 flex-shrink-0"
                  style={{ backgroundColor: source.color }}
                />
                <span className="text-gray-600 truncate">{source.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Leads</h3>
        </div>
        <div className="overflow-x-auto mobile-scroll scroll-shadow">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lead
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {lead.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {lead.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">
                      {lead.company}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                      {getStatusText(lead.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${lead.value.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full" 
                          style={{ width: `${lead.score}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{lead.score}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;