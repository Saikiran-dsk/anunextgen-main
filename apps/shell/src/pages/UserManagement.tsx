import React, { useState, useEffect } from 'react';
import { Users, UserPlus, MoreVertical, Shield, UserX, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Input, Badge, Dropdown } from '@anu/ui';
import { useAuth } from '../hooks/useAuth';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  token: string;
  status: string;
}

const UserManagement = () => {
  const { tenantId, token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('USER');
  const [inviting, setInviting] = useState(false);

  const fetchData = async () => {
    if (!tenantId || !token) return;
    setLoading(true);
    try {
      const [usersRes, invitesRes] = await Promise.all([
        fetch(`http://localhost:8081/api/auth/users`, {
          headers: { 'Authorization': `Bearer ${token}`, 'X-Tenant-Id': tenantId }
        }),
        fetch(`http://localhost:8081/api/invitations`, {
          headers: { 'Authorization': `Bearer ${token}`, 'X-Tenant-Id': tenantId }
        })
      ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (invitesRes.ok) setInvitations(await invitesRes.json());
    } catch (err) {
      console.error('Failed to fetch workspace data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenantId, token]);

  const handleInvite = async () => {
    if (!inviteEmail || !tenantId || !token) return;
    setInviting(true);
    try {
      const res = await fetch(`http://localhost:8081/api/invitations`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Tenant-Id': tenantId 
        },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole })
      });

      if (res.ok) {
        setShowInviteModal(false);
        setInviteEmail('');
        fetchData();
      } else {
        const error = await res.text();
        alert(`Failed to invite: ${error}`);
      }
    } catch (err) {
      alert('Network error during invitation');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <div>
          <h3 className="text-xl font-bold mb-1">Members</h3>
          <p className="text-sm text-gray-500 font-light">Manage who has access to this workspace.</p>
        </div>
        <Button 
          variant="primary"
          size="md"
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all shadow-lg shadow-blue-600/20 h-auto"
        >
          <UserPlus size={16} />
          Invite Member
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
        {/* Active Members Table */}
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Member</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Role</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && users.length === 0 ? (
                <tr><td colSpan={4} className="p-12 text-center text-gray-500 italic">Synchronizing members...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="p-12 text-center text-gray-500 italic">No members found.</td></tr>
              ) : users.map(user => (
                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-anu-primary/20 to-anu-accent/20 flex items-center justify-center font-bold text-anu-primary border border-anu-primary/20">
                        {user.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="font-bold text-gray-200">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                      {user.role?.includes('ADMIN') ? <Shield size={12} className="text-anu-primary" /> : <Users size={12} />}
                      {user.role}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge 
                      variant={user.status === 'ACTIVE' ? 'success' : 'neutral'}
                      className="px-3 py-1 rounded-full text-[10px] font-black tracking-tight h-auto"
                    >
                      {user.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                        variant="ghost" 
                        size="xs"
                        className="p-2 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white transition-colors h-8 w-8"
                    >
                      <MoreVertical size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pending Invitations Section */}
        {invitations.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">Pending Invitations</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {invitations.map(invite => (
                <div key={invite.id} className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-xl text-anu-primary">
                      <Mail size={16} />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-300">{invite.email}</div>
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{invite.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">Awaiting acceptance</span>
                    <Button 
                        variant="ghost" 
                        size="xs"
                        className="p-2 hover:bg-red-500/10 text-gray-600 hover:text-red-500 transition-colors rounded-lg h-7 w-7"
                    >
                        <UserX size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Invite Modal Overlay */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#020617]/80 backdrop-blur-md"
              onClick={() => setShowInviteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 border-white/10"
            >
              <h3 className="text-2xl font-black mb-2 tracking-tight">Invite Team Member</h3>
              <p className="text-gray-400 text-sm mb-8 font-light">Send an invitation to join your workspace.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Email Address</label>
                  <div className="relative">
                    <Input 
                      variant="ghost"
                      type="email" 
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="colleague@domain.com" 
                      className="w-full bg-white/5 border border-white/5 rounded-xl p-4 pl-12 outline-none focus:border-anu-primary/50 transition-all font-medium text-white h-14" 
                      leftAddon={<Mail size={16} className="text-gray-500" />}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Workspace Role</label>
                  <Dropdown 
                    value={inviteRole}
                    onChange={(val) => setInviteRole(val)}
                    options={[
                        { label: 'Standard User', value: 'USER' },
                        { label: 'Workspace Admin', value: 'ADMIN' }
                    ]}
                    className="w-full h-14"
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <Button 
                    variant="ghost"
                    size="lg"
                    disabled={inviting}
                    onClick={() => setShowInviteModal(false)}
                    className="flex-1 py-4 rounded-xl font-bold bg-white/5 hover:bg-white/10 transition-colors h-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="primary"
                    size="lg"
                    disabled={inviting || !inviteEmail}
                    onClick={handleInvite}
                    className="flex-1 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed h-auto"
                  >
                    {inviting ? 'Sending...' : 'Send Invite'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;
