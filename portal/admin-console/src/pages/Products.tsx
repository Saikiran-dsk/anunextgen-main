import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Plus, Edit, Trash2, Check, X, Loader2, AlertTriangle } from 'lucide-react';
import axios from 'axios';

interface Plan {
  id: number;
  name: string;
  price: number;
  description: string;
  features: string[];
  active: boolean;
  maxUsers?: number;
  billingCycle: string;
}

const Products = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [newPlan, setNewPlan] = useState<Partial<Plan>>({
    name: '',
    price: 0,
    description: '',
    features: [],
    active: true,
    billingCycle: 'monthly'
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError('');
      const baseUrl = '';
      const response = await axios.get(`${baseUrl}/api/admin/plans`);
      setPlans(response.data);
    } catch (error) {
      console.error('Failed to fetch plans', error);
      setError('Failed to load plans. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleSave = async (plan: Plan) => {
    try {
      const baseUrl = '';
      if (plan.id) {
        await axios.put(`${baseUrl}/api/admin/plans/${plan.id}`, plan);
      } else {
        await axios.post(`${baseUrl}/api/admin/plans`, plan);
      }
      fetchPlans();
      setEditingPlan(null);
      setShowAddForm(false);
      setNewPlan({
        name: '',
        price: 0,
        description: '',
        features: [],
        active: true,
        billingCycle: 'monthly'
      });
    } catch (error) {
      console.error('Failed to save plan', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        const baseUrl = '';
        await axios.delete(`${baseUrl}/api/admin/plans/${id}`);
        fetchPlans();
      } catch (error) {
        console.error('Failed to delete plan', error);
      }
    }
  };

  const addFeature = (plan: Partial<Plan>, feature: string) => {
    if (plan.features) {
      plan.features.push(feature);
    } else {
      plan.features = [feature];
    }
  };

  const removeFeature = (plan: Partial<Plan>, index: number) => {
    if (plan.features) {
      plan.features.splice(index, 1);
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
            <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-semibold text-red-400 mb-2">Error Loading Plans</h3>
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
              <h1 className="text-4xl font-black tracking-tighter mb-2">Product Management</h1>
              <p className="text-gray-500 font-light">Manage subscription plans and pricing.</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-purple-600 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-purple-500 transition-all"
            >
              <Plus size={18} /> Add Plan
            </button>
          </header>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map(plan => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-2xl font-black text-purple-400">₹{plan.price}</p>
                    <p className="text-sm text-gray-500">per {plan.billingCycle}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingPlan(plan)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-all"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="p-2 hover:bg-red-600/20 text-red-400 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
                <ul className="space-y-2 mb-4">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check size={14} className="text-green-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.maxUsers && (
                  <p className="text-xs text-gray-500">Max users: {plan.maxUsers}</p>
                )}
              </motion.div>
            ))}
          </div>

          {/* Add/Edit Modal */}
          {(showAddForm || editingPlan) && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#020617] border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <h2 className="text-2xl font-bold mb-6">
                  {editingPlan ? 'Edit Plan' : 'Add New Plan'}
                </h2>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleSave(editingPlan || newPlan as Plan);
                }} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Name</label>
                      <input
                        type="text"
                        value={editingPlan?.name || newPlan.name}
                        onChange={(e) => {
                          if (editingPlan) {
                            setEditingPlan({ ...editingPlan, name: e.target.value });
                          } else {
                            setNewPlan({ ...newPlan, name: e.target.value });
                          }
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editingPlan?.price || newPlan.price}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          if (editingPlan) {
                            setEditingPlan({ ...editingPlan, price: value });
                          } else {
                            setNewPlan({ ...newPlan, price: value });
                          }
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                      value={editingPlan?.description || newPlan.description}
                      onChange={(e) => {
                        if (editingPlan) {
                          setEditingPlan({ ...editingPlan, description: e.target.value });
                        } else {
                          setNewPlan({ ...newPlan, description: e.target.value });
                        }
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500 h-24"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Features</label>
                    <div className="space-y-2">
                      {(editingPlan?.features || newPlan.features || []).map((feature, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={feature}
                            onChange={(e) => {
                              const features = [...(editingPlan?.features || newPlan.features || [])];
                              features[index] = e.target.value;
                              if (editingPlan) {
                                setEditingPlan({ ...editingPlan, features });
                              } else {
                                setNewPlan({ ...newPlan, features });
                              }
                            }}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const features = [...(editingPlan?.features || newPlan.features || [])];
                              features.splice(index, 1);
                              if (editingPlan) {
                                setEditingPlan({ ...editingPlan, features });
                              } else {
                                setNewPlan({ ...newPlan, features });
                              }
                            }}
                            className="p-2 text-red-400 hover:bg-red-600/20 rounded-lg"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          if (editingPlan) {
                            addFeature(editingPlan, '');
                          } else {
                            addFeature(newPlan, '');
                          }
                        }}
                        className="text-purple-400 hover:text-purple-300 text-sm font-medium"
                      >
                        + Add Feature
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Max Users</label>
                      <input
                        type="number"
                        value={editingPlan?.maxUsers || newPlan.maxUsers || ''}
                        onChange={(e) => {
                          const value = e.target.value ? parseInt(e.target.value) : undefined;
                          if (editingPlan) {
                            setEditingPlan({ ...editingPlan, maxUsers: value });
                          } else {
                            setNewPlan({ ...newPlan, maxUsers: value });
                          }
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                        placeholder="Unlimited"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Billing Cycle</label>
                      <select
                        value={editingPlan?.billingCycle || newPlan.billingCycle}
                        onChange={(e) => {
                          if (editingPlan) {
                            setEditingPlan({ ...editingPlan, billingCycle: e.target.value });
                          } else {
                            setNewPlan({ ...newPlan, billingCycle: e.target.value });
                          }
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlan(null);
                        setShowAddForm(false);
                      }}
                      className="px-6 py-3 bg-gray-600 text-white rounded-xl font-medium hover:bg-gray-500 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-500 transition-all"
                    >
                      Save Plan
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Products;