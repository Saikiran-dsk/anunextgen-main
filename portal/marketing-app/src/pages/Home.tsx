import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Shield, Zap, Globe, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="pt-24 pb-16">
      {/* Hero Section */}
      <section className="container mx-auto px-6 text-center mb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-7xl font-black mb-6 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            Enterprise OS for the <br /> Next Generation.
          </h1>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto mb-10 font-light">
            One platform. 16 powerful apps. Total multi-tenant isolation. 
            Scale your organization with AnuNextGen's unified workspace.
          </p>
          <div className="flex items-center justify-center gap-6">
            <Link 
              to="/signup" 
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-full font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-600/20"
            >
              Get Started for Free <ChevronRight size={18} />
            </Link>
            <button className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-bold transition-all">
              Watch Demo
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24">
        {[
          { icon: Shield, title: 'Secure Vault', desc: 'End-to-end encryption for all your secrets and files.' },
          { icon: Zap, title: 'Real-time Sync', desc: 'Collaborate live across Docs, Sheets, and Whiteboards.' },
          { icon: Globe, title: 'Custom Domains', desc: 'Your workspace, your branding. Fully isolated subdomains.' },
          { icon: Users, title: 'Team Controls', desc: 'Granular RBAC and multi-user administration tools.' },
        ].map((feat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 rounded-3xl bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-400 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <feat.icon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{feat.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Pricing Section */}
      <PricingSection />
    </div>
  );
};

const PricingSection = () => {
  const [plans, setPlans] = React.useState([]);

  React.useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/admin/plans/active');
        const data = await response.json();
        setPlans(data);
      } catch (error) {
        console.error('Failed to fetch plans', error);
      }
    };
    fetchPlans();
  }, []);

  return (
    <section className="container mx-auto px-6 mb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <h2 className="text-5xl font-black mb-6 tracking-tighter">Choose Your Plan</h2>
        <p className="text-gray-400 text-xl max-w-2xl mx-auto">
          Start free and scale as you grow. All plans include our core features.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative p-8 rounded-3xl border transition-all group ${
              plan.name === 'Premium' 
                ? 'bg-gradient-to-br from-purple-600/10 to-pink-600/10 border-purple-500/30' 
                : 'bg-white/5 border-white/5 hover:border-blue-500/30'
            }`}
          >
            {plan.name === 'Premium' && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-full text-sm font-bold">
                Most Popular
              </div>
            )}
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <div className="text-5xl font-black mb-2">
                ₹{plan.price}
                <span className="text-lg font-normal text-gray-500">/{plan.billingCycle}</span>
              </div>
              <p className="text-gray-400 text-sm">{plan.description}</p>
            </div>
            <ul className="space-y-4 mb-8">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-600/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-green-400"></div>
                  </div>
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
            <button className={`w-full py-4 rounded-2xl font-bold transition-all ${
              plan.name === 'Premium'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}>
              {plan.price === 0 ? 'Get Started Free' : 'Start Free Trial'}
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Home;
