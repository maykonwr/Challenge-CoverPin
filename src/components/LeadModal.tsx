import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: any;
  onSave: (lead: any) => void;
}

const LeadModal = ({ isOpen, onClose, lead, onSave }: LeadModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    status: 'new',
    score: 50,
    source: '',
    value: '',
    notes: '',
    tags: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        company: lead.company || '',
        phone: lead.phone || '',
        status: lead.status || 'new',
        score: lead.score || 50,
        source: lead.source || '',
        value: lead.value?.toString() || '',
        notes: lead.notes || '',
        tags: lead.tags?.join(', ') || '',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        status: 'new',
        score: 50,
        source: '',
        value: '',
        notes: '',
        tags: '',
      });
    }
    setErrors({});
  }, [lead, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company is required';
    }

    if (!formData.source.trim()) {
      newErrors.source = 'Source is required';
    }

    if (!formData.value || isNaN(Number(formData.value)) || Number(formData.value) < 0) {
      newErrors.value = 'Value must be a valid number';
    }

    if (formData.score < 0 || formData.score > 100) {
      newErrors.score = 'Score must be between 0 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const leadData = {
      ...formData,
      value: Number(formData.value),
      score: Number(formData.score),
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
    };

    onSave(leadData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
        <form onSubmit={handleSubmit}>
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {lead ? 'Edit Lead' : 'New Lead'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Name and Email */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`form-input ${errors.name ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="Enter lead name"
                />
                {errors.name && <p className="text-error-600 text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-input ${errors.email ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="Enter email address"
                />
                {errors.email && <p className="text-error-600 text-sm mt-1">{errors.email}</p>}
              </div>
            </div>

            {/* Company and Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Company</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className={`form-input ${errors.company ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="Enter company name"
                />
                {errors.company && <p className="text-error-600 text-sm mt-1">{errors.company}</p>}
              </div>
              
              <div>
                <label className="form-label">Phone (Optional)</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            {/* Status and Source */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="proposal">Proposal</option>
                  <option value="won">Won</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
              
              <div>
                <label className="form-label">Source</label>
                <input
                  type="text"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className={`form-input ${errors.source ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="e.g., Website, LinkedIn, Referral"
                />
                {errors.source && <p className="text-error-600 text-sm mt-1">{errors.source}</p>}
              </div>
            </div>

            {/* Value and Score */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Potential Value ($)</label>
                <input
                  type="number"
                  name="value"
                  value={formData.value}
                  onChange={handleChange}
                  min="0"
                  step="100"
                  className={`form-input ${errors.value ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="0"
                />
                {errors.value && <p className="text-error-600 text-sm mt-1">{errors.value}</p>}
              </div>
              
              <div>
                <label className="form-label">Lead Score (0-100)</label>
                <input
                  type="number"
                  name="score"
                  value={formData.score}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  className={`form-input ${errors.score ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''}`}
                />
                {errors.score && <p className="text-error-600 text-sm mt-1">{errors.score}</p>}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="form-label">Tags (comma-separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., enterprise, high-value, decision-maker"
              />
              <p className="text-sm text-gray-500 mt-1">Separate multiple tags with commas</p>
            </div>

            {/* Notes */}
            <div>
              <label className="form-label">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="form-input resize-none"
                placeholder="Add any additional notes about this lead..."
              />
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {lead ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadModal;