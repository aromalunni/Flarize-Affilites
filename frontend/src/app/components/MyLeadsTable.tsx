'use client';

import { useState, useEffect } from 'react';
import { leadsAPI } from '@/lib/api';
import { Eye, Filter, AlertCircle } from 'lucide-react';

export default function MyLeadsTable() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);

  useEffect(() => {
    loadLeads();
  }, [statusFilter]);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const response = await leadsAPI.getMyLeads(statusFilter || undefined);
      setLeads(response.data);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      'New': 'bg-blue-100 text-blue-800',
      'Contacted': 'bg-purple-100 text-purple-800',
      'Site Visit': 'bg-indigo-100 text-indigo-800',
      'Quotation Sent': 'bg-yellow-100 text-yellow-800',
      'Installed': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getCommissionColor = (status: string) => {
    const colors: any = {
      'Pending': 'text-yellow-600',
      'Approved': 'text-green-600',
      'Paid': 'text-blue-600',
    };
    return colors[status] || 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-orange border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-navy">My Leads</h2>
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Site Visit">Site Visit</option>
            <option value="Quotation Sent">Quotation Sent</option>
            <option value="Installed">Installed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No leads found</p>
          <p className="text-gray-400 text-sm">Submit your first lead to get started!</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Lead ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Location</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Property</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Commission</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 font-mono text-sm">{lead.lead_id}</td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-navy">{lead.customer_name}</div>
                      <div className="text-sm text-gray-500">{lead.customer_mobile}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">{lead.location}</div>
                      <div className="text-xs text-gray-500">{lead.district}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-medium">{lead.property_type}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {lead.commission_amount > 0 ? (
                        <div>
                          <div className="font-bold text-navy">₹{lead.commission_amount}</div>
                          <div className={`text-xs font-semibold ${getCommissionColor(lead.commission_status)}`}>
                            {lead.commission_status}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="text-orange hover:text-orange/80 transition"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {leads.map((lead) => (
              <div key={lead.id} className="border-2 border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-mono text-sm text-gray-600">{lead.lead_id}</div>
                    <div className="font-bold text-navy text-lg">{lead.customer_name}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(lead.status)}`}>
                    {lead.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{lead.location}, {lead.district}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Property:</span>
                    <span className="font-medium">{lead.property_type}</span>
                  </div>
                  {lead.commission_amount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Commission:</span>
                      <div className="text-right">
                        <div className="font-bold text-navy">₹{lead.commission_amount}</div>
                        <div className={`text-xs font-semibold ${getCommissionColor(lead.commission_status)}`}>
                          {lead.commission_status}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Submitted:</span>
                    <span className="text-xs">{new Date(lead.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedLead(lead)}
                  className="mt-3 w-full bg-orange/10 text-orange py-2 rounded-lg font-semibold hover:bg-orange/20 transition"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedLead(null)}>
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-bold text-navy mb-6">Lead Details</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Lead ID</p>
                  <p className="font-mono font-semibold">{selectedLead.lead_id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedLead.status)}`}>
                    {selectedLead.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600">Customer Name</p>
                <p className="font-semibold text-lg">{selectedLead.customer_name}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Mobile Number</p>
                <p className="font-semibold">{selectedLead.customer_mobile}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Location</p>
                <p className="font-semibold">{selectedLead.location}, {selectedLead.district}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Property Type</p>
                  <p className="font-semibold">{selectedLead.property_type}</p>
                </div>
                {selectedLead.eb_bill_range && (
                  <div>
                    <p className="text-sm text-gray-600">EB Bill Range</p>
                    <p className="font-semibold">{selectedLead.eb_bill_range}</p>
                  </div>
                )}
              </div>

              {selectedLead.notes && (
                <div>
                  <p className="text-sm text-gray-600">Notes</p>
                  <p className="text-gray-700">{selectedLead.notes}</p>
                </div>
              )}

              {selectedLead.commission_amount > 0 && (
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Commission</p>
                  <p className="text-2xl font-bold text-navy">₹{selectedLead.commission_amount}</p>
                  <p className={`text-sm font-semibold mt-1 ${getCommissionColor(selectedLead.commission_status)}`}>
                    Status: {selectedLead.commission_status}
                  </p>
                </div>
              )}

              {selectedLead.status === 'Rejected' && selectedLead.rejection_reason && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <p className="text-sm font-semibold text-red-800 mb-1">Rejection Reason:</p>
                  <p className="text-red-700">{selectedLead.rejection_reason}</p>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <p>Submitted: {new Date(selectedLead.created_at).toLocaleString()}</p>
                <p>Last Updated: {new Date(selectedLead.updated_at).toLocaleString()}</p>
              </div>
            </div>

            <button
              onClick={() => setSelectedLead(null)}
              className="mt-6 w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
