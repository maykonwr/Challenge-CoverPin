import React, { useState } from 'react';
import { Plus, Search, Filter, Eye, Edit, Trash2, Users, Phone, Mail, Building, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import LeadModal from '../components/LeadModal';
import aiService from '../services/aiService';

const Leads = () => {
  const { state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [viewingLead, setViewingLead] = useState(null);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [selectedLeadAnalysis, setSelectedLeadAnalysis] = useState(null);

  // Listen for global search events from header
  React.useEffect(() => {
    const handleGlobalSearch = (event: CustomEvent) => {
      setSearchTerm(event.detail);
    };

    window.addEventListener('globalSearch', handleGlobalSearch as EventListener);
    
    // Check URL for search parameter
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }

    return () => {
      window.removeEventListener('globalSearch', handleGlobalSearch as EventListener);
    };
  }, []);
  const sources = ['all', ...Array.from(new Set(state.leads.map(l => l.source)))];

  const filteredLeads = state.leads
    .filter(lead => {
      const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lead.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
      const matchesSource = filterSource === 'all' || lead.source === filterSource;
      return matchesSearch && matchesStatus && matchesSource;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'score':
          return b.score - a.score;
        case 'value':
          return b.value - a.value;
        default:
          return 0;
      }
    });

  const handleAddLead = () => {
    setEditingLead(null);
    setIsModalOpen(true);
  };

  const handleEditLead = (lead: any) => {
    setEditingLead(lead);
    setIsModalOpen(true);
  };

  const handleDeleteLead = (leadId: string) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      dispatch({ type: 'DELETE_LEAD', payload: leadId });
    }
  };

  const handleViewAIAnalysis = (lead: any) => {
    const analysis = aiService.analyzeLead(lead, state.leads);
    setSelectedLeadAnalysis({ lead, analysis });
    setShowAIAnalysis(true);
  };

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
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-error-600';
  };

  const leadStats = {
    total: state.leads.length,
    new: state.leads.filter(l => l.status === 'new').length,
    contacted: state.leads.filter(l => l.status === 'contacted').length,
    qualified: state.leads.filter(l => l.status === 'qualified').length,
    proposal: state.leads.filter(l => l.status === 'proposal').length,
    won: state.leads.filter(l => l.status === 'won').length,
    lost: state.leads.filter(l => l.status === 'lost').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-600 mt-1">
            Manage your lead pipeline and convert prospects into customers
          </p>
        </div>
        <button
          onClick={handleAddLead}
          className="btn-primary flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Lead
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-7 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{leadStats.total}</p>
            </div>
            <Users className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">New</p>
              <p className="text-2xl font-bold text-gray-600">{leadStats.new}</p>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Contacted</p>
              <p className="text-2xl font-bold text-purple-600">{leadStats.contacted}</p>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Qualified</p>
              <p className="text-2xl font-bold text-blue-600">{leadStats.qualified}</p>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Proposal</p>
              <p className="text-2xl font-bold text-warning-600">{leadStats.proposal}</p>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Won</p>
              <p className="text-2xl font-bold text-success-600">{leadStats.won}</p>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Lost</p>
              <p className="text-2xl font-bold text-error-600">{leadStats.lost}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10 w-full"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-input"
            >
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="form-input"
            >
              <option value="all">All sources</option>
              {sources.filter(source => source !== 'all').map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-input"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="score">Highest score</option>
              <option value="value">Highest value</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Grid */}
      {filteredLeads.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No leads found
          </h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || filterStatus !== 'all' || filterSource !== 'all'
              ? 'Try adjusting your search filters'
              : 'Get started by adding your first lead'}
          </p>
          {!searchTerm && filterStatus === 'all' && filterSource === 'all' && (
            <button onClick={handleAddLead} className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="card overflow-hidden group hover:shadow-lg transition-shadow duration-300">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {lead.name}
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <Building className="w-4 h-4 mr-1" />
                      {lead.company}
                    </p>
                  </div>
                  <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                    {getStatusText(lead.status)}
                  </span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600 flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-gray-400" />
                    {lead.email}
                  </p>
                  {lead.phone && (
                    <p className="text-sm text-gray-600 flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      {lead.phone}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      ${lead.value.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {lead.source}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <Star className={`w-4 h-4 mr-1 ${getScoreColor(lead.score)}`} />
                      <span className={`text-sm font-medium ${getScoreColor(lead.score)}`}>
                        {lead.score}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Score</p>
                  </div>
                </div>

                {lead.tags && lead.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {lead.tags.slice(0, 2).map((tag, index) => (
                      <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        {tag}
                      </span>
                    ))}
                    {lead.tags.length > 2 && (
                      <span className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        +{lead.tags.length - 2}
                      </span>
                    )}
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingLead(lead)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEditLead(lead)}
                      className="p-2 text-gray-400 hover:text-warning-600 hover:bg-warning-50 rounded-lg transition-colors duration-200"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleViewAIAnalysis(lead)}
                      className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors duration-200"
                      title="AI Analysis"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteLead(lead.id)}
                      className="p-2 text-gray-400 hover:text-error-600 hover:bg-error-50 rounded-lg transition-colors duration-200"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <LeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        lead={editingLead}
        onSave={(leadData) => {
          if (editingLead) {
            dispatch({
              type: 'UPDATE_LEAD',
              payload: { ...leadData, id: editingLead.id }
            });
          } else {
            dispatch({
              type: 'ADD_LEAD',
              payload: { ...leadData, createdAt: new Date().toISOString().split('T')[0] }
            });
          }
          setIsModalOpen(false);
        }}
      />

      {/* Lead View Modal */}
      {viewingLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Lead Details</h2>
                <button
                  onClick={() => setViewingLead(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {viewingLead.name}
                    </h3>
                    <p className="text-lg text-gray-600 mb-4">
                      {viewingLead.company}
                    </p>
                  </div>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(viewingLead.status)}`}>
                    {getStatusText(viewingLead.status)}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm text-gray-500">Email</span>
                      <p className="font-medium">{viewingLead.email}</p>
                    </div>
                    {viewingLead.phone && (
                      <div>
                        <span className="text-sm text-gray-500">Phone</span>
                        <p className="font-medium">{viewingLead.phone}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-gray-500">Source</span>
                      <p className="font-medium">{viewingLead.source}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm text-gray-500">Potential Value</span>
                      <p className="text-2xl font-bold text-primary-600">
                        ${viewingLead.value.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Lead Score</span>
                      <div className="flex items-center mt-1">
                        <div className="w-24 bg-gray-200 rounded-full h-3 mr-3">
                          <div 
                            className={`h-3 rounded-full ${
                              viewingLead.score >= 80 ? 'bg-success-500' :
                              viewingLead.score >= 60 ? 'bg-warning-500' : 'bg-error-500'
                            }`}
                            style={{ width: `${viewingLead.score}%` }}
                          ></div>
                        </div>
                        <span className={`font-medium ${getScoreColor(viewingLead.score)}`}>
                          {viewingLead.score}/100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {viewingLead.notes && (
                  <div>
                    <span className="text-sm text-gray-500">Notes</span>
                    <p className="mt-1 p-3 bg-gray-50 rounded-lg">{viewingLead.notes}</p>
                  </div>
                )}
                
                {viewingLead.tags && viewingLead.tags.length > 0 && (
                  <div>
                    <span className="text-sm text-gray-500">Tags</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {viewingLead.tags.map((tag, index) => (
                        <span key={index} className="inline-flex px-3 py-1 text-sm bg-primary-100 text-primary-800 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <span className="text-sm text-gray-500">Created</span>
                    <p className="font-medium">{new Date(viewingLead.createdAt).toLocaleDateString()}</p>
                  </div>
                  {viewingLead.lastActivity && (
                    <div>
                      <span className="text-sm text-gray-500">Last Activity</span>
                      <p className="font-medium">{new Date(viewingLead.lastActivity).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Analysis Modal */}
      {showAIAnalysis && selectedLeadAnalysis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">AI Analysis</h2>
                    <p className="text-gray-600">{selectedLeadAnalysis.lead.name} from {selectedLeadAnalysis.lead.company}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAIAnalysis(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Conversion Probability */}
                <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Probability</h3>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary-600 mb-2">
                      {Math.round(selectedLeadAnalysis.analysis.conversionProbability * 100)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-purple-600 h-3 rounded-full transition-all duration-1000" 
                        style={{ width: `${selectedLeadAnalysis.analysis.conversionProbability * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Priority: <span className={`font-medium ${
                        selectedLeadAnalysis.analysis.priority === 'urgent' ? 'text-error-600' :
                        selectedLeadAnalysis.analysis.priority === 'high' ? 'text-warning-600' :
                        selectedLeadAnalysis.analysis.priority === 'medium' ? 'text-blue-600' :
                        'text-gray-600'
                      }`}>
                        {selectedLeadAnalysis.analysis.priority.toUpperCase()}
                      </span>
                    </p>
                  </div>
                </div>

                {/* AI Score */}
                <div className="bg-gradient-to-r from-success-50 to-blue-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Quality Score</h3>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-success-600 mb-2">
                      {selectedLeadAnalysis.analysis.score}/100
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div 
                        className="bg-gradient-to-r from-success-500 to-blue-600 h-3 rounded-full transition-all duration-1000" 
                        style={{ width: `${selectedLeadAnalysis.analysis.score}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Based on AI analysis of multiple factors
                    </p>
                  </div>
                </div>
              </div>

              {/* Insights */}
              {selectedLeadAnalysis.analysis.insights.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedLeadAnalysis.analysis.insights.map((insight, index) => (
                      <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <p className="text-sm text-blue-900">{insight}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {selectedLeadAnalysis.analysis.recommendations.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
                  <div className="space-y-3">
                    {selectedLeadAnalysis.analysis.recommendations.map((rec, index) => (
                      <div key={index} className="bg-success-50 border border-success-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-success-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <p className="text-sm text-success-900">{rec}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Actions */}
              {selectedLeadAnalysis.analysis.nextActions.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Next Actions</h3>
                  <div className="space-y-3">
                    {selectedLeadAnalysis.analysis.nextActions.map((action, index) => (
                      <div key={index} className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-warning-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <p className="text-sm text-warning-900">{action}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Risk Factors */}
              {selectedLeadAnalysis.analysis.riskFactors.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Factors</h3>
                  <div className="space-y-3">
                    {selectedLeadAnalysis.analysis.riskFactors.map((risk, index) => (
                      <div key={index} className="bg-error-50 border border-error-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-error-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <p className="text-sm text-error-900">{risk}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;