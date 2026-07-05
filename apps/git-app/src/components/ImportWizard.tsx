import React, { useState } from 'react';
import { useGitStore } from '../store/gitStore';
import { X, Github, Box, Shield, ArrowRight, CheckCircle2, Loader2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ImportWizard = () => {
    const { isImportWizardOpen, setIsImportWizardOpen } = useGitStore();
    const [step, setStep] = useState(1);
    const [selectedRepo, setSelectedRepo] = useState<number[]>([]);
    const [isImporting, setIsImporting] = useState(false);

    if (!isImportWizardOpen) return null;

    const mockExternalRepos = [
        { id: 1, name: 'react-design-tokens', source: 'GitHub', stars: 120 },
        { id: 2, name: 'anu-nextgen-docs', source: 'GitHub', stars: 45 },
        { id: 3, name: 'legacy-data-scripts', source: 'Bitbucket', stars: 0 },
        { id: 4, name: 'mobile-app-legacy', source: 'Bitbucket', stars: 12 },
    ];

    const handleImport = () => {
        setIsImporting(true);
        setTimeout(() => {
            setIsImporting(false);
            setStep(3);
        }, 3000);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-slate-900/40 backdrop-blur-md">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-[800px] h-[600px] bg-white rounded-[48px] shadow-2xl border border-white flex flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="px-12 py-10 border-b border-slate-50 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">Sync Repository</h2>
                            <p className="text-xs font-medium text-slate-400 mt-1">Connect your code from GitHub and Bitbucket.</p>
                        </div>
                        <button 
                            onClick={() => {
                                setIsImportWizardOpen(false);
                                setStep(1);
                            }}
                            className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-12">
                        {step === 1 && (
                            <div className="space-y-10">
                                <div className="grid grid-cols-2 gap-6">
                                    <SourceButton 
                                        icon={Github} 
                                        name="GitHub" 
                                        desc="Connect public and private repos" 
                                        onClick={() => setStep(2)}
                                    />
                                    <SourceButton 
                                        icon={Box} 
                                        name="Bitbucket" 
                                        desc="Import your Atlassian projects" 
                                        onClick={() => setStep(2)}
                                    />
                                </div>
                                <div className="p-8 bg-blue-50/50 rounded-[32px] border border-blue-50 flex items-start gap-4">
                                     <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0">
                                        <Shield size={20} />
                                     </div>
                                     <div>
                                        <h4 className="text-[11px] font-black text-blue-900 uppercase tracking-widest mb-1">Security & Privacy</h4>
                                        <p className="text-[11px] font-medium text-blue-700 leading-relaxed">
                                            AnuGit requests read-only access to your repositories. We clone your code into our isolated internal Gitea engine. Your tokens are stored in the Zero-Knowledge Vault.
                                        </p>
                                     </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-8">
                                <div className="relative">
                                    <Search className="absolute left-6 top-4.5 text-slate-300" size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Search your external repositories..."
                                        className="w-full pl-16 pr-8 py-4.5 bg-slate-50 border border-slate-50 rounded-[24px] text-sm font-bold placeholder:text-slate-300 focus:outline-none focus:bg-white focus:border-blue-100 transition-all"
                                    />
                                </div>

                                <div className="space-y-3">
                                    {mockExternalRepos.map(repo => (
                                        <div 
                                            key={repo.id}
                                            onClick={() => setSelectedRepo(prev => prev.includes(repo.id) ? prev.filter(id => id !== repo.id) : [...prev, repo.id])}
                                            className={`p-6 rounded-[28px] border-2 transition-all cursor-pointer flex items-center justify-between group ${
                                                selectedRepo.includes(repo.id) ? 'border-blue-500 bg-blue-50/20' : 'border-slate-50 bg-white hover:border-slate-200'
                                            }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                                                    {repo.source === 'GitHub' ? <Github size={20} /> : <Box size={20} />}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-black text-slate-800">{repo.name}</h4>
                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">{repo.source} • {repo.stars} stars</span>
                                                </div>
                                            </div>
                                            {selectedRepo.includes(repo.id) && <CheckCircle2 className="text-blue-500" size={24} />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
                                <div className="w-24 h-24 rounded-[40px] bg-emerald-50 text-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-500/10">
                                    <CheckCircle2 size={48} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">Import Started!</h3>
                                    <p className="text-sm font-medium text-slate-400 mt-2">Your repositories are being cloned and indexed. <br/>You'll receive a notification once they are ready.</p>
                                </div>
                                <button 
                                    onClick={() => setIsImportWizardOpen(false)}
                                    className="px-12 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-[24px]"
                                >
                                    Go to Dashboard
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {step === 2 && (
                        <div className="px-12 py-8 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-400">{selectedRepo.length} repositories selected</span>
                            <div className="flex items-center gap-4">
                                <button onClick={() => setStep(1)} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900">Back</button>
                                <button 
                                    onClick={handleImport}
                                    disabled={selectedRepo.length === 0 || isImporting}
                                    className="flex items-center gap-3 px-10 py-3.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-slate-200 disabled:opacity-50 disabled:shadow-none"
                                >
                                    {isImporting ? <Loader2 size={16} className="animate-spin" /> : <Loader2 size={16} />} 
                                    {isImporting ? 'Processing...' : 'Start Import'}
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

const SourceButton = ({ icon: Icon, name, desc, onClick }: any) => (
    <button 
        onClick={onClick}
        className="text-left p-8 rounded-[40px] border-2 border-slate-50 hover:border-slate-200 hover:shadow-xl hover:shadow-slate-100 transition-all group"
    >
        <div className="w-14 h-14 rounded-[24px] bg-slate-50 flex items-center justify-center text-slate-900 mb-6 group-hover:scale-110 transition-transform">
            <Icon size={28} />
        </div>
        <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{name}</h4>
        <p className="text-sm font-black text-slate-800 leading-tight">{desc}</p>
        <div className="mt-8 flex justify-end">
            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all">
                <ArrowRight size={18} />
            </div>
        </div>
    </button>
);

export default ImportWizard;
