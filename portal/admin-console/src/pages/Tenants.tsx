import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MoreVertical, Building2, ExternalLink, Loader2, AlertTriangle, Trash2, Edit, Check, X, Clock, Pause, Play } from 'lucide-react';
import axios from 'axios';

interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  plan: string;
  status: 'Active' | 'Suspended' | 'Trial' | 'Deleted';
  created: string;
}

const Tenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Suspended' | 'Trial' | 'Deleted' | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTenants = async (page: number = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      params.append('page', page.toString());
      params.append('size', '10');

      const res = await axios.get(`/api/admin/tenants?${params}`);
      setTenants(res.data.content);
      setTotalPages(res.data.totalPages);
      setCurrentPage(page);
    } catch (err) {
      console.error('Failed to fetch tenants', err);
      setError('Failed to load tenants. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [searchTerm, statusFilter]);

  const handleStatusChange = async (tenantId: string, newStatus: 'Active' | 'Suspended' | 'Deleted') => {
    try {
      await axios.patch(`/api/admin/tenants/${tenantId}/status`, { status: newStatus });
      fetchTenants(currentPage);
    } catch (err) {
      console.error('Failed to update tenant status', err);
      setError('Failed to update tenant status. Please try again.');
    }
  };

  const handleDelete = async (tenantId: string) => {
    if (window.confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/admin/tenants/${tenantId}`);
        fetchTenants();
      } catch (err) {
        console.error('Failed to delete tenant', err);
        setError('Failed to delete tenant. Please try again.');
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return <Play className="text-emerald-400" size={12} />;
      case 'Suspended': return <Pause className="text-yellow-400" size={12} />;
      case 'Trial': return <Clock className="text-blue-400" size={12} />;
      case 'Deleted': return <Trash2 className="text-red-400" size={12} />;
      default: return <Clock className="text-gray-400" size={12} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-emerald-400 bg-emerald-500/10';
      case 'Suspended': return 'text-yellow-400 bg-yellow-500/10';
      case 'Trial': return 'text-blue-400 bg-blue-500/10';
      case 'Deleted': return 'text-red-400 bg-red-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">Tenant Directory</h1>
          <p className="text-gray-500 font-light">Manage all organizations on the platform.</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="text"
                placeholder="Search tenants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-purple-500/50 transition-all text-sm w-64"
              />
           </div>
           <select
             value={statusFilter}
             onChange={(e) => setStatusFilter(e.target.value as any)}
             className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-gray-500 hover:text-white transition-all"
           >
             <option value="All">All Status</option>
             <option value="Active">Active</option>
             <option value="Suspended">Suspended</option>
             <option value="Trial">Trial</option>
             <option value="Deleted">Deleted</option>
           </select>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 className="text-blue-400 animate-spin" size={48} />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-[400px]">
          <div className="text-center">
            <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-semibold text-red-400 mb-2">Error Loading Tenants</h3>
            <p className="text-gray-500 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                <th className="px-8 py-6">Organization</th>
                <th className="px-8 py-6">Workspace</th>
                <th className="px-8 py-6">Plan</th>
                <th className="px-8 py-6">Status</th>
                <th className="px-8 py-6">Created</th>
                <th className="px-8 py-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tenants.map(tenant => (
                <tr key={tenant.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-600/10 flex items-center justify-center text-purple-400">
                        <Building2 size={18} />
                      </div>
                      <span className="font-bold">{tenant.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      {tenant.subdomain}.anunextgen.com
                      <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      tenant.plan === 'Enterprise' ? 'bg-purple-600/20 text-purple-400' : 
                      tenant.plan === 'Premium' ? 'bg-blue-600/20 text-blue-400' : 'bg-gray-600/20 text-gray-400'
                    }`}>
                      {tenant.plan}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm">
                    <span className={`flex items-center gap-2 ${getStatusColor(tenant.status)}`}>
                      {getStatusIcon(tenant.status)}
                      {tenant.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm text-gray-500">{new Date(tenant.created).toLocaleDateString()}</td>
                  <td className="px-8 py-6">
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleStatusChange(tenant.id, tenant.status === 'Active' ? 'Suspended' : 'Active')}
                        className="p-2 text-gray-600 hover:text-white transition-colors"
                      >
                        {tenant.status === 'Active' ? <Pause size={18} /> : <Play size={18} />}
                      </button>
                      <button
                        onClick={() => handleDelete(tenant.id)}
                        className="p-2 text-red-400 hover:bg-red-600/20 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between p-6 border-t border-white/5">
              <button
                onClick={() => fetchTenants(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-500 hover:bg-white/10 transition-all"
              >
                Previous
              </button>
              <div className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </div>
              <button
                onClick={() => fetchTenants(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-500 hover:bg-white/10 transition-all"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Tenants;
