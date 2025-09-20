import React from 'react';
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, FunnelChart, Funnel, LabelList } from 'recharts';
import { useApp } from '../context/AppContext';

const Analytics = () => {
  const { state } = useApp();

  // Calculate analytics data
  const totalLeads = state.leads.length;
  const wonLeads = state.leads.filter(l => l.status === 'won').length;
  const lostLeads = state.leads.filter(l => l.status === 'lost').length;
  const activeLeads = state.leads.filter(l => !['won', 'lost'].includes(l.status)).length;
  
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads * 100).toFixed(1) : '0';
  const avgDealSize = wonLeads > 0 ? Math.round(state.leads.filter(l => l.status === 'won').reduce((sum, lead) => sum + lead.value, 0) / wonLeads) : 0;
  const totalRevenue = state.leads.filter(l => l.status === 'won').reduce((sum, lead) => sum + lead.value, 0);
  const pipelineValue = state.leads.filter(l => !['won', 'lost'].includes(l.status)).reduce((sum, lead) => sum + lead.value, 0);

  // Monthly performance data
  const monthlyData = [
    { month: 'Jan', leads: 45, won: 8, revenue: 125000 },
    { month: 'Feb', leads: 38, won: 6, revenue: 98000 },
    { month: 'Mar', leads: 52, won: 12, revenue: 145000 },
    { month: 'Apr', leads: 41, won: 9, revenue: 112000 },
    { month: 'May', leads: 48, won: 11, revenue: 135000 },
    { month: 'Jun', leads: 55, won: 14, revenue: 165000 },
  ];

  // Lead source performance
  const sourceData = [
    { name: 'Website', leads: 35, won: 8, value: 180000, color: '#3B82F6' },
    { name: 'LinkedIn', leads: 25, won: 6, value: 145000, color: '#10B981' },
    { name: 'Referral', leads: 20, won: 7, value: 165000, color: '#F59E0B' },
    { name: 'Cold Email', leads: 15, won: 2, value: 45000, color: '#EF4444' },
    { name: 'Trade Show', leads: 5, won: 2, value: 85000, color: '#8B5CF6' },
  ];

  // Sales funnel data
  const funnelData = [
    { name: 'Leads', value: totalLeads, fill: '#E5E7EB' },
    { name: 'Contacted', value: state.leads.filter(l => ['contacted', 'qualified', 'proposal', 'won'].includes(l.status)).length, fill: '#D1D5DB' },
    { name: 'Qualified', value: state.leads.filter(l => ['qualified', 'proposal', 'won'].includes(l.status)).length, fill: '#9CA3AF' },
    { name: 'Proposal', value: state.leads.filter(l => ['proposal', 'won'].includes(l.status)).length, fill: '#6B7280' },
    { name: 'Won', value: wonLeads, fill: '#10B981' },
  ];

  // Lead score distribution
  const scoreDistribution = [
    { range: '0-20', count: state.leads.filter(l => l.score >= 0 && l.score < 20).length },
    { range: '20-40', count: state.leads.filter(l => l.score >= 20 && l.score < 40).length },
    { range: '40-60', count: state.leads.filter(l => l.score >= 40 && l.score < 60).length },
    { range: '60-80', count: state.leads.filter(l => l.score >= 60 && l.score < 80).length },
    { range: '80-100', count: state.leads.filter(l => l.score >= 80 && l.score <= 100).length },
  ];

  const stats = [
    {
      name: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      change: '+15.3%',
      changeType: 'increase' as const,
      icon: DollarSign,
      color: 'bg-success-500',
    },
    {
      name: 'Pipeline Value',
      value: `$${pipelineValue.toLocaleString()}`,
      change: `${activeLeads} active leads`,
      changeType: 'neutral' as const,
      icon: Target,
      color: 'bg-primary-500',
    },
    {
      name: 'Conversion Rate',
      value: `${conversionRate}%`,
      change: `${wonLeads}/${totalLeads} leads`,
      changeType: 'neutral' as const,
      icon: TrendingUp,
      color: 'bg-warning-500',
    },
    {
      name: 'Avg Deal Size',
      value: `$${avgDealSize.toLocaleString()}`,
      change: 'Last 6 months',
      changeType: 'neutral' as const,
      icon: Users,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-1">
          Track your lead performance and conversion metrics
        </p>
      </div>

      {/* Key Metrics */}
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

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Performance */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Performance</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                formatter={(value: any, name: string) => [
                  name === 'revenue' ? `$${value.toLocaleString()}` : value,
                  name === 'revenue' ? 'Revenue' : name === 'won' ? 'Won Deals' : 'Total Leads'
                ]}
                labelStyle={{ color: '#666' }}
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Line type="monotone" dataKey="leads" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} />
              <Line type="monotone" dataKey="won" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sales Funnel */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Sales Funnel</h3>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={funnelData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#666" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="#666" fontSize={12} width={80} />
              <Tooltip 
                formatter={(value: any) => [value, 'Count']}
                labelStyle={{ color: '#666' }}
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Lead Score Distribution */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Lead Score Distribution</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="range" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip 
                formatter={(value: any) => [value, 'Leads']}
                labelStyle={{ color: '#666' }}
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Source Performance */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Source Performance</h3>
          </div>
          <div className="space-y-4">
            {sourceData.map((source, index) => {
              const conversionRate = source.leads > 0 ? (source.won / source.leads * 100).toFixed(1) : '0';
              return (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: source.color }}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{source.name}</p>
                      <p className="text-sm text-gray-500">{source.leads} leads • {source.won} won</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{conversionRate}%</p>
                    <p className="text-sm text-gray-500">${source.value.toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Performance Summary Table */}
      <div className="card">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Monthly Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Month
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Leads
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Won Deals
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Conversion Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Deal Size
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {monthlyData.map((month, index) => {
                const conversionRate = month.leads > 0 ? (month.won / month.leads * 100).toFixed(1) : '0';
                const avgDealSize = month.won > 0 ? Math.round(month.revenue / month.won) : 0;
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {month.month}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {month.leads}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {month.won}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {conversionRate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${month.revenue.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${avgDealSize.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;