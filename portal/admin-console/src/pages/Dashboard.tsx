import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, Building2, CreditCard, Activity, ShieldAlert, Loader2, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const StatCard = ({ icon, title, value, trend }: any) => (
  <div className="p-6 bg-[#0f172a]/50 border border-white/5 rounded-2xl backdrop-blur-xl hover:bg-[#0f172a]/80 transition-all duration-300">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
        {icon}
      </div>
      <span className="text-xs font-medium text-emerald-400 px-2 py-0.5 bg-emerald-400/10 rounded-full">
        {trend}
      </span>
    </div>
    <div>
      <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTenants: 0,
    activeTenants: 0,
    mrr: 0,
    totalRevenue: 0,
    systemHealth: 'Loading...'
  });

  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const buildUrl = (path: string) => path;

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await axios.get(buildUrl('/api/admin/dashboard'));
        setStats({
          totalTenants: res.data.totalTenants,
          activeTenants: res.data.activeTenants,
          mrr: res.data.mrr,
          totalRevenue: res.data.totalRevenue,
          systemHealth: 'Healthy'
        });

        // Get audit logs
        const auditRes = await axios.get(buildUrl('/api/admin/audits'));
        setAudits(auditRes.data);
      } catch (err: any) {
        console.error('Failed to fetch stats', err);
        setError(`Failed to load dashboard data. ${err?.message ?? ''}`);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const data = [
    { name: 'Jan', tenants: 400 },
    { name: 'Feb', tenants: 600 },
    { name: 'Mar', tenants: 800 },
    { name: 'Apr', tenants: 1100 },
    { name: 'May', tenants: 1240 },
  ];

  const revenueData = [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 2000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 1890 },
    { name: 'Sat', revenue: 2390 },
    { name: 'Sun', revenue: 3490 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 className="text-blue-400 animate-spin" size={48} />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-[400px]">
          <div className="text-center">
            <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-semibold text-red-400 mb-2">Error Loading Dashboard</h3>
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
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Platform Overview
            </h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {stats.systemHealth}
            </div>
          </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Building2 className="text-blue-400" />} 
          title="Total Tenants" 
          value={stats.totalTenants} 
          trend="+12%" 
        />
        <StatCard 
          icon={<Users className="text-purple-400" />} 
          title="Active Tenants" 
          value={stats.activeTenants} 
          trend="82%" 
        />
        <StatCard 
          icon={<CreditCard className="text-emerald-400" />} 
          title="MRR" 
          value={`$${stats.mrr}`} 
          trend="+5.4%" 
        />
        <StatCard 
          icon={<ShieldAlert className="text-orange-400" />} 
          title="Total Revenue" 
          value={`$${stats.totalRevenue}`} 
          trend="94%" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 bg-[#0f172a]/50 border border-white/5 rounded-2xl backdrop-blur-xl">
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Tenant Growth
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Bar dataKey="tenants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-[#0f172a]/50 border border-white/5 rounded-2xl backdrop-blur-xl">
          <h2 className="text-lg font-semibold mb-6">Revenue Stream</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="p-6 bg-[#0f172a]/50 border border-white/5 rounded-2xl backdrop-blur-xl">
        <h2 className="text-lg font-semibold mb-6">Global Audit Logs</h2>
        <div className="space-y-4">
          {audits.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No logs found</div>
          ) : (
            audits.map((log: any) => (
              <div key={log.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${log.action === 'LOGIN' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-200">{log.action}</div>
                    <div className="text-sm text-slate-500">{log.details}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-400">{log.performedBy}</div>
                  <div className="text-xs text-slate-600">{new Date(log.timestamp).toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )}
</div>
  );
};

export default Dashboard;
