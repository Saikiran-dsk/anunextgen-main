import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Globe, Key, User, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button, Input } from '@anu/ui';
import { useNavigate } from 'react-router-dom';

export const OnboardingPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleFinish = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 text-center"
        >
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-8"
              >
                <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center text-blue-400 mx-auto mb-6">
                  <ShieldCheck size={40} />
                </div>
                <h1 className="text-4xl font-black tracking-tighter">Welcome to your workspace!</h1>
                <p className="text-gray-400 text-lg max-w-md mx-auto">Your isolated cluster has been successfully provisioned. Let's get your team set up.</p>
                
                <Button 
                  variant="primary"
                  size="lg"
                  onClick={() => setStep(2)}
                  className="px-12 py-8 rounded-2xl font-bold text-lg transition-all h-auto"
                >
                  Start Onboarding
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <h2 className="text-3xl font-black mb-2">Invite your team</h2>
                <p className="text-gray-500 mb-8">Add colleagues to collaborate in real-time.</p>
                <div className="space-y-4 text-left max-w-md mx-auto">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="relative">
                            <Input 
                                variant="ghost"
                                inputSize="lg"
                                type="email" 
                                placeholder="colleague@company.com" 
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500/50 h-14" 
                                leftAddon={<Mail className="text-gray-600" size={16} />}
                            />
                        </div>
                    ))}
                </div>
                <div className="flex gap-4 justify-center">
                   <Button 
                        variant="ghost" 
                        size="lg"
                        onClick={() => setStep(1)} 
                        className="px-8 py-4 bg-white/5 rounded-2xl font-bold h-auto"
                   >
                       Back
                   </Button>
                   <Button 
                        variant="primary" 
                        size="lg"
                        onClick={() => setStep(3)} 
                        className="px-12 py-4 rounded-2xl font-bold h-auto"
                   >
                       Next Step
                   </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="w-20 h-20 bg-emerald-600/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
                  <Globe size={40} />
                </div>
                <h2 className="text-3xl font-black">All set!</h2>
                <p className="text-gray-400 text-lg">Your workspace is ready. Redirecting to your dashboard...</p>
                <Button 
                  variant="primary"
                  size="lg"
                  onClick={handleFinish}
                  className="px-12 py-8 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold text-lg transition-all h-auto"
                >
                  Go to Dashboard
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
