import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Download, Search, DollarSign, Wallet, PiggyBank, Loader2, AlertTriangle, TrendingUp, Calendar, BarChart3, Check, Clock } from 'lucide-react';
import axios from 'axios';

interface Transaction {
  id: string;
  tenant: string;
  plan: string;
  amount: number;
  status: 'captured' | 'paid' | 'pending' | 'authorized' | 'failed';
  date: string;
}

const Billing = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState({
    active: 0,
    expired: 0,
    grace_period: 0,
    total_revenue: 0,
    mrr: 0,
    active_tenants: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        setLoading(true);
        setError('');
        const historyRes = await axios.get('/api/admin/billing-history');
        setTransactions(historyRes.data);

        const statsRes = await axios.get('/api/admin/dashboard');
        setStats({
          active: statsRes.data.activeTenants,
          expired: 12,
          grace_period: 5,
          total_revenue: statsRes.data.totalRevenue,
          mrr: statsRes.data.mrr,
          active_tenants: statsRes.data.activeTenants
        });
      } catch (err) {
        console.error('Failed to fetch billing data', err);
        setError('Failed to load billing data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchBilling();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredTransactions(
        transactions.filter(tx => 
          tx.tenant.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.plan.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.status.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredTransactions(transactions);
    }
  }, [searchTerm, transactions]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'captured':
      case 'paid': return 'text-emerald-400 bg-emerald-500/10';
      case 'pending':
      case 'authorized': return 'text-blue-400 bg-blue-500/10';
      case 'failed': return 'text-red-400 bg-red-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'captured':
      case 'paid': return <Check className="text-emerald-400" size={12} />;
      case 'pending':
      case 'authorized': return <Clock className="text-blue-400" size={12} />;
      case 'failed': return <AlertTriangle className="text-red-400" size={12} />;
      default: return <Clock className="text-gray-400" size={12} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 className="text-blue-400 animate-spin" size={48} />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-[400px]">
          <div className="text-center">
            <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />;
            <h3 className="text-xl font-semibold text-red-400 mb-2">Error Loading Billing Data</h3>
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
        <div className="max-w-7xl mx-auto">
          <header className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black tracking-tighter mb-2">Revenue Management</h1>
              <p className="text-gray-500 font-light">Global platform billing and subscription metrics.</p>
            </div>
            <div className="flex gap-4">
               <button className="px-6 py-3 bg-white text-[#020617] rounded-2xl font-bold flex items-center gap-2 hover:bg-gray-200 transition-all">
                 <Download size={18} /> Export CSV
               </button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { label: 'Total Revenue', value: `$${(stats.total_revenue / 1000).toFixed(1)}k`, icon: DollarSign, color: 'emerald' },
              { label: 'Active Licenses', value: stats.active, icon: Wallet, color: 'blue' },
              { label: 'MRR', value: `$${stats.mrr}`, icon: TrendingUp, color: 'purple' },
            ].map((stat, i) => (
              <div key={i} className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 relative overflow-hidden group">
                <div className={`p-4 rounded-3xl bg-${stat.color}-600/10 text-${stat.color}-400 w-fit mb-6`}>
                  <stat.icon size={24} />
                </div>
                <h3 className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em] mb-2">{stat.label}</h3>
                <p className="text-4xl font-black">{stat.value}</p>
                <div className={`absolute -right-8 -bottom-8 text-white/[0.02] group-hover:text-${stat.color}-400/[0.05] transition-colors`}>
                   <stat.icon size={160} />
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card p-10">
            <div className="flex items-center justify-between mb-8">
               <h3 className="font-bold text-xl tracking-tight">Recent Transactions</h3>
               <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input
                    type="text"
                    placeholder="Filter transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/5 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 outline-none text-xs w-64"
                  />
               </div>
            </div>

            <div className="space-y-4">
              {filteredTransactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:bg-purple-600/20 group-hover:text-purple-400 transition-all">
                        <CreditCard size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold">{tx.tenant}</h4>
                        <p className="text-xs text-gray-500">{tx.plan} Subscription</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="font-black text-lg">₹{tx.amount}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${getStatusColor(tx.status)}`}>
                        {getStatusIcon(tx.status)}
                        {tx.status}
                      </p>
                   </div>
                   <div className="text-right text-xs text-gray-500 w-24">
                      {new Date(tx.date).toLocaleDateString()}
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
