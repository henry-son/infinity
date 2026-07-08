/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, Plus, Trash2, Mail, Users, FileText, 
  CreditCard, Shield, RefreshCw, Save, Check, 
  CheckSquare, Terminal, Cpu, Cloud, Code, Sparkles, AlertTriangle, KeyRound, Briefcase, Star
} from 'lucide-react';
import { Service, Subscription, Inquiry, Branding, MpesaConfig, Project, Testimonial } from '../types';

interface AdminDashboardProps {
  onClose: () => void;
  onRefreshBranding: () => void;
}

export default function AdminDashboard({ onClose, onRefreshBranding }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'services' | 'subscriptions' | 'inquiries' | 'branding' | 'content' | 'mpesa' | 'admins'>('services');

  // Authentication gate states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminUsernameInput, setAdminUsernameInput] = useState('admin');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  // Multi-Admin states
  const [adminsList, setAdminsList] = useState<any[]>([]);
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPasswordText, setNewAdminPasswordText] = useState('');

  // Server Data
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  
  // Forms & State
  const [brandingForm, setBrandingForm] = useState<Branding>({
    name: '',
    logo: 'Terminal',
    slogan: '',
    email: '',
    phone: '',
    address: ''
  });
  
  const [mpesaForm, setMpesaForm] = useState({
    mpesaMode: 'sandbox' as 'sandbox' | 'live',
    consumerKey: '',
    consumerSecret: '',
    shortcode: '',
    passkey: ''
  });

  // New Service Form
  const [newService, setNewService] = useState({
    title: '',
    category: 'Development',
    description: '',
    price: 1500,
    billing: 'one-time' as 'one-time' | 'monthly',
    icon: 'Code',
    featureInput: '',
    features: [] as string[]
  });

  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    category: 'Web App',
    tags: '',
    image: '',
    link: ''
  });

  const [newTestimonial, setNewTestimonial] = useState({
    name: '',
    role: '',
    company: '',
    comment: '',
    rating: 5,
    avatar: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Load backend data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [srvRes, projRes, testRes, subRes, inqRes, brandRes, mpesaRes, admRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/portfolio'),
        fetch('/api/testimonials'),
        fetch('/api/subscriptions'),
        fetch('/api/contact'),
        fetch('/api/branding'),
        fetch('/api/mpesa/config'),
        fetch('/api/admin/list')
      ]);

      if (srvRes.ok) setServices(await srvRes.json());
      if (projRes.ok) setProjects(await projRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
      if (subRes.ok) setSubscriptions(await subRes.json());
      if (inqRes.ok) setInquiries(await inqRes.json());
      if (admRes.ok) setAdminsList(await admRes.json());
      if (brandRes.ok) {
        const brandData = await brandRes.json();
        setBrandingForm(brandData);
      }
      if (mpesaRes.ok) {
        const mpesaData = await mpesaRes.json();
        setMpesaForm(prev => ({
          ...prev,
          mpesaMode: mpesaData.mpesaMode,
          shortcode: mpesaData.shortcode,
          // Leave consumer credentials empty as placeholders
          consumerKey: mpesaData.hasConsumerKey ? '••••••••••••••••••••••••••••' : '',
          consumerSecret: mpesaData.hasConsumerSecret ? '••••••••••••••••••••••••••••' : '',
          passkey: mpesaData.hasPasskey ? '••••••••••••••••••••••••••••' : ''
        }));
      }
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const triggerToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Add Service Feature Bullet
  const handleAddFeature = () => {
    if (newService.featureInput.trim()) {
      setNewService(prev => ({
        ...prev,
        features: [...prev.features, prev.featureInput.trim()],
        featureInput: ''
      }));
    }
  };

  // Remove Feature Bullet
  const handleRemoveFeature = (index: number) => {
    setNewService(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  // Save New Service
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title || !newService.description || !newService.price) {
      triggerToast('Please fill in service Title, Description, and Price.', true);
      return;
    }

    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add service');

      triggerToast('New service successfully added and published live!');
      
      // Reset form
      setNewService({
        title: '',
        category: 'Development',
        description: '',
        price: 1500,
        billing: 'one-time',
        icon: 'Code',
        featureInput: '',
        features: []
      });

      // Reload
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || 'Error occurred while saving service', true);
    }
  };

  // Delete Service
  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service? Customers will no longer be able to subscribe to it.')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete service');
      }
      triggerToast('Service removed successfully.');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title.trim() || !newProject.description.trim()) {
      triggerToast('Project title and description are required.', true);
      return;
    }

    try {
      const response = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProject,
          tags: newProject.tags.split(',').map(tag => tag.trim()).filter(Boolean)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add project');

      triggerToast('Project added to the public portfolio.');
      setNewProject({ title: '', description: '', category: 'Web App', tags: '', image: '', link: '' });
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Remove this project from the public portfolio?')) return;
    try {
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete project');
      triggerToast('Project removed successfully.');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestimonial.name.trim() || !newTestimonial.comment.trim()) {
      triggerToast('Client name and feedback are required.', true);
      return;
    }

    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTestimonial)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add testimonial');

      triggerToast('Testimonial published successfully.');
      setNewTestimonial({ name: '', role: '', company: '', comment: '', rating: 5, avatar: '' });
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!window.confirm('Remove this testimonial from the public site?')) return;
    try {
      const res = await fetch(`/api/testimonials/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete testimonial');
      triggerToast('Testimonial removed successfully.');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  // Update Branding
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandingForm.name.trim()) {
      triggerToast('Company name is required.', true);
      return;
    }

    try {
      const response = await fetch('/api/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brandingForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save branding');

      triggerToast('Branding updated successfully in real-time!');
      onRefreshBranding(); // Trigger reload on parent nav bar
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  // Update M-Pesa config
  const handleSaveMpesa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Send only non-placeholder values
      const bodyToSend: any = {
        mpesaMode: mpesaForm.mpesaMode,
        shortcode: mpesaForm.shortcode,
      };

      if (mpesaForm.consumerKey && !mpesaForm.consumerKey.includes('•••')) {
        bodyToSend.consumerKey = mpesaForm.consumerKey;
      }
      if (mpesaForm.consumerSecret && !mpesaForm.consumerSecret.includes('•••')) {
        bodyToSend.consumerSecret = mpesaForm.consumerSecret;
      }
      if (mpesaForm.passkey && !mpesaForm.passkey.includes('•••')) {
        bodyToSend.passkey = mpesaForm.passkey;
      }

      const response = await fetch('/api/mpesa/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyToSend)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save configuration');

      triggerToast('Safaricom Daraja configuration updated successfully!');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  // Authenticate Admin Session
  const handleAdminVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPasswordInput.trim()) {
      setAdminAuthError('Access password is required');
      return;
    }
    setIsVerifyingAdmin(true);
    setAdminAuthError('');
    try {
      const response = await fetch('/api/admin/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: adminUsernameInput,
          password: adminPasswordInput 
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Access Denied');
      }
      setIsAdminAuthenticated(true);
      triggerToast('Administrator session verified successfully!');
      fetchData(); // Reload all data on login success
    } catch (err: any) {
      setAdminAuthError(err.message || 'Incorrect administrator credentials');
    } finally {
      setIsVerifyingAdmin(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUsername.trim() || !newAdminName.trim() || !newAdminPasswordText.trim()) {
      triggerToast('All fields (Username, Name, Password) are required.', true);
      return;
    }
    try {
      const res = await fetch('/api/admin/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newAdminUsername,
          name: newAdminName,
          password: newAdminPasswordText
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add admin');
      
      triggerToast('New administrator added successfully!');
      setNewAdminUsername('');
      setNewAdminName('');
      setNewAdminPasswordText('');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  const handleDeleteAdmin = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this administrator account?')) return;
    try {
      const res = await fetch(`/api/admin/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete admin');
      
      triggerToast('Administrator deleted successfully!');
      fetchData();
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  // Change Admin password
  const handleAdminPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPassword.trim()) {
      triggerToast('New password cannot be empty', true);
      return;
    }
    try {
      const response = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newAdminPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update password');
      triggerToast('Administrator password updated successfully!');
      setNewAdminPassword('');
    } catch (err: any) {
      triggerToast(err.message, true);
    }
  };

  // Helper to render dynamic custom icons
  const getLogoIconComponent = (logoName: string) => {
    switch (logoName) {
      case 'Code': return <Code className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      case 'Cloud': return <Cloud className="w-5 h-5" />;
      case 'Terminal': return <Terminal className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      default: return <Terminal className="w-5 h-5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950 flex flex-col font-sans overflow-hidden">
      
      {/* Toast Notifier */}
      <div className="fixed top-5 right-5 z-50 space-y-2">
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex items-center gap-2 bg-emerald-950 border border-emerald-800 text-emerald-400 px-4 py-3 rounded-none shadow-2xl text-sm"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex items-center gap-2 bg-rose-950 border border-rose-800 text-rose-400 px-4 py-3 rounded-none shadow-2xl text-sm"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </div>

      {/* Top Banner */}
      <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-950/50 border border-indigo-800/40 rounded-none text-indigo-400">
            <Settings className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-white text-base">Branded Executive Control Panel</h1>
            <p className="text-[11px] text-slate-400 font-mono">Real-time Service Manager & Safe Daraja Transaction Auditor</p>
          </div>
        </div>
        <button
          id="close-admin-btn"
          onClick={onClose}
          className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs rounded-none transition-colors cursor-pointer"
        >
          Exit Admin Mode
        </button>
      </div>

      {!isAdminAuthenticated ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-950 p-6 relative">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-5 pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-sm bg-slate-900 border border-slate-800 p-8 space-y-6 shadow-2xl relative"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-indigo-600 border-4 border-slate-950 rounded-none flex items-center justify-center text-white shadow-lg">
              <Shield className="w-5 h-5" />
            </div>
            
            <div className="text-center pt-4 space-y-2">
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-sans">Administrator Gate</h2>
              <p className="text-xs text-slate-400 leading-normal">Enter your administrative passcode to unlock the Control Panel.</p>
            </div>

            <form onSubmit={handleAdminVerify} className="space-y-4">
              <div>
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 text-left">Admin Username</label>
                <input
                  id="admin-auth-username"
                  type="text"
                  value={adminUsernameInput}
                  onChange={(e) => setAdminUsernameInput(e.target.value)}
                  placeholder="e.g. admin"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5 text-left">Password / Passcode</label>
                <input
                  id="admin-auth-passcode"
                  type="password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Enter administrator password..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono"
                  required
                />
              </div>

              {adminAuthError && (
                <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-400 text-[10px] text-center font-mono rounded-none">
                  {adminAuthError}
                </div>
              )}

              <button
                id="authenticate-admin-btn"
                type="submit"
                disabled={isVerifyingAdmin}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isVerifyingAdmin ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Unlock Terminal</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-800/60">
              <span className="text-[10px] font-mono text-slate-500 block">
                Default credentials: <strong className="text-indigo-400 select-all">admin</strong>
              </span>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Dashboard Grid Container */
        <div className="flex flex-1 overflow-hidden">
        
        {/* Left Drawer Navigation */}
        <div className="w-64 border-r border-slate-800 bg-slate-900/40 p-4 space-y-1 overflow-y-auto shrink-0 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="px-3 mb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">Workspace Engines</span>
            </div>
            
            <button
              id="tab-services"
              onClick={() => setActiveTab('services')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'services' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <Plus className="w-4 h-4" />
              <span>Real-time Service Editor</span>
            </button>

            <button
              id="tab-subscriptions"
              onClick={() => setActiveTab('subscriptions')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'subscriptions' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <CreditCard className="w-4 h-4" />
              <span className="flex-1">STK Trans History</span>
              {subscriptions.length > 0 && (
                <span className="bg-slate-950 border border-slate-800 text-[10px] text-indigo-400 font-mono font-bold px-1.5 py-0.5 rounded-full shrink-0">
                  {subscriptions.length}
                </span>
              )}
            </button>

            <button
              id="tab-inquiries"
              onClick={() => setActiveTab('inquiries')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'inquiries' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <Mail className="w-4 h-4" />
              <span className="flex-1">Client Inquiries</span>
              {inquiries.length > 0 && (
                <span className="bg-slate-950 border border-slate-800 text-[10px] text-amber-400 font-mono font-bold px-1.5 py-0.5 rounded-full shrink-0">
                  {inquiries.length}
                </span>
              )}
            </button>

            <button
              id="tab-branding"
              onClick={() => setActiveTab('branding')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'branding' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Branding Configurator</span>
            </button>

            <button
              id="tab-content"
              onClick={() => setActiveTab('content')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'content' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Portfolio & Reviews</span>
            </button>

            <button
              id="tab-mpesa"
              onClick={() => setActiveTab('mpesa')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'mpesa' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <KeyRound className="w-4 h-4" />
              <span>M-Pesa Credentials</span>
            </button>

            <button
              id="tab-admins"
              onClick={() => setActiveTab('admins')}
              className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${activeTab === 'admins' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
            >
              <Users className="w-4 h-4" />
              <span>Administrators</span>
            </button>
          </div>

          {/* Connected state indicators */}
          <div className="bg-slate-950/80 p-3 rounded-none border border-slate-800/60 font-mono text-[9px] text-slate-500 space-y-1">
            <div className="flex items-center gap-1.5 justify-between">
              <span>M-Pesa Status:</span>
              <span className={`font-semibold ${mpesaForm.mpesaMode === 'sandbox' ? 'text-amber-400' : 'text-emerald-400'}`}>
                {mpesaForm.mpesaMode === 'sandbox' ? 'SANDBOX SIMULATOR' : 'LIVE API PROXY'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 justify-between">
              <span>Database state:</span>
              <span className="text-indigo-400 font-semibold flex items-center gap-1">
                ● ACTIVE FILE DB
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Display Canvas */}
        <div className="flex-1 bg-slate-950 p-6 overflow-y-auto">
          {isLoading && (
            <div className="absolute inset-0 bg-slate-950/70 z-30 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <LoaderSpin />
                <span className="text-xs font-mono text-slate-400">Synchronizing database changes...</span>
              </div>
            </div>
          )}

          {/* TAB 1: REAL-TIME SERVICE BUILDER & EDITOR */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Interactive Service Directory Builder</h2>
                <p className="text-xs text-slate-400">Add or remove tech packages below. Changes apply instantly to client catalog screens.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Add Service Card */}
                <form id="add-service-form" onSubmit={handleSaveService} className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
                    <Plus className="w-4 h-4 text-indigo-400" /> Create Custom Package
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Service Title</label>
                      <input
                        id="srv-title-input"
                        type="text"
                        value={newService.title}
                        onChange={(e) => setNewService(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g. Enterprise Cloud Deployment"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Price (KES)</label>
                        <input
                          id="srv-price-input"
                          type="number"
                          value={newService.price}
                          onChange={(e) => setNewService(prev => ({ ...prev, price: Math.max(1, Number(e.target.value)) }))}
                          placeholder="e.g. 2500"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Billing Frequency</label>
                        <select
                          id="srv-billing-select"
                          value={newService.billing}
                          onChange={(e: any) => setNewService(prev => ({ ...prev, billing: e.target.value }))}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="one-time">One-Time Payment</option>
                          <option value="monthly">Monthly Subscription</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Department Category</label>
                        <select
                          id="srv-category-select"
                          value={newService.category}
                          onChange={(e) => setNewService(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="Development">Software Engineering</option>
                          <option value="Infrastructure">Cloud & Infrastructure</option>
                          <option value="Security">Cybersecurity</option>
                          <option value="AI/ML">Artificial Intelligence</option>
                          <option value="Design">Visual/UI Design</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Lucide Symbol Icon</label>
                        <select
                          id="srv-icon-select"
                          value={newService.icon}
                          onChange={(e) => setNewService(prev => ({ ...prev, icon: e.target.value }))}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="Code">Code Bracket</option>
                          <option value="Cpu">CPU Silicon Chip</option>
                          <option value="Cloud">Cloud Server</option>
                          <option value="Terminal">Terminal Console</option>
                          <option value="Shield">Shield Lock</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Product Description</label>
                      <textarea
                        id="srv-desc-input"
                        value={newService.description}
                        onChange={(e) => setNewService(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        placeholder="Detailed service summary explaining value delivery..."
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none resize-none"
                      />
                    </div>

                    {/* Features List Bullets */}
                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Key Deliverables / Features</label>
                      <div className="flex gap-2">
                        <input
                          id="srv-feature-input"
                          type="text"
                          value={newService.featureInput}
                          onChange={(e) => setNewService(prev => ({ ...prev, featureInput: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                          placeholder="e.g. 24/7 Server Threat Monitoring"
                          className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                        <button
                          id="add-feature-btn"
                          type="button"
                          onClick={handleAddFeature}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Add
                        </button>
                      </div>

                      {/* Display added bullets */}
                      <div className="mt-2 space-y-1 max-h-24 overflow-y-auto">
                        {newService.features.map((feat, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-slate-950 border border-slate-800/50 py-1 px-2.5 rounded text-[11px] text-slate-300">
                            <span className="truncate">{feat}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveFeature(idx)}
                              className="text-slate-500 hover:text-rose-400 transition-colors ml-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        {newService.features.length === 0 && (
                          <p className="text-[10px] text-slate-500 italic mt-1">No feature bullets added yet. Press Add above.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    id="save-service-btn"
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Publish New Service Live
                  </button>
                </form>

                {/* Published Services list */}
                <div className="lg:col-span-7 space-y-4">
                  <h3 className="font-semibold text-white text-sm border-b border-slate-800 pb-2">
                    Published Active Directory Packages ({services.length})
                  </h3>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {services.map((srv) => (
                      <div key={srv.id} className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-indigo-950/40 border border-indigo-800/40 rounded-lg text-indigo-400 shrink-0">
                            {getLogoIconComponent(srv.icon)}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-white text-xs">{srv.title}</h4>
                              <span className="text-[9px] bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-indigo-400 font-mono font-bold uppercase">{srv.category}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{srv.description}</p>
                            <p className="text-xs font-bold text-emerald-400 pt-0.5">
                              KES {srv.price.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">/ {srv.billing}</span>
                            </p>
                          </div>
                        </div>

                        <button
                          id={`delete-srv-${srv.id}`}
                          onClick={() => handleDeleteService(srv.id)}
                          className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-950 transition-all shrink-0 cursor-pointer"
                          title="Remove package"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {services.length === 0 && (
                      <div className="py-12 border border-dashed border-slate-800 rounded-xl text-center">
                        <p className="text-xs text-slate-500">No active services in the database. Use the creator form to compile one.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: STK TRANSACTION HISTORY AUDITOR */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">M-Pesa STK Subscriptions Audit</h2>
                <p className="text-xs text-slate-400">Review real-time client transaction states, automated retry loops, and webhook callbacks.</p>
              </div>

              {/* Transactions logs table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-950/75 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                        <th className="p-4">Customer Details</th>
                        <th className="p-4">Service Package</th>
                        <th className="p-4">Billing Amount</th>
                        <th className="p-4">Checkout Request ID</th>
                        <th className="p-4">Status & Code</th>
                        <th className="p-4">Date & Retries</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {subscriptions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="p-4">
                            <div className="font-sans text-xs font-semibold text-slate-100">{sub.customerName}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{sub.customerPhone}</div>
                          </td>
                          <td className="p-4 font-sans text-xs text-slate-300 font-medium">
                            {sub.serviceTitle}
                          </td>
                          <td className="p-4">
                            <span className="text-emerald-400 font-bold">KES {sub.price.toLocaleString()}</span>
                            <span className="text-[9px] text-slate-500 block">EAT Zone</span>
                          </td>
                          <td className="p-4 text-[10px] text-slate-400 truncate max-w-[120px]" title={sub.checkoutRequestId}>
                            {sub.checkoutRequestId}
                          </td>
                          <td className="p-4">
                            {sub.status === 'Completed' ? (
                              <div className="inline-flex items-center gap-1 bg-emerald-950/50 border border-emerald-800 text-emerald-400 text-[10px] py-1 px-2.5 rounded-full font-sans font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                <span>Completed</span>
                              </div>
                            ) : sub.status === 'Failed' ? (
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1 bg-rose-950/50 border border-rose-800 text-rose-400 text-[10px] py-0.5 px-2.5 rounded-full font-sans font-medium">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                  <span>Failed</span>
                                </div>
                                <span className="block text-[9px] text-rose-400 max-w-[150px] truncate" title={sub.errorMessage}>
                                  Code {sub.errorCode}: {sub.errorMessage}
                                </span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1 bg-amber-950/50 border border-amber-800 text-amber-400 text-[10px] py-1 px-2.5 rounded-full font-sans font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                <span>Pending PIN</span>
                              </div>
                            )}
                          </td>
                          <td className="p-4 text-[10px]">
                            <div className="text-slate-400">{new Date(sub.timestamp).toLocaleString()}</div>
                            <div className="mt-0.5 text-slate-500">
                              Auto-Retries: <span className={sub.retryCount > 0 ? 'text-amber-400 font-bold' : 'text-slate-500'}>{sub.retryCount}</span>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {subscriptions.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-12 text-slate-500 text-xs">
                            No billing transactions registered in this database session yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CLIENT CONTACT INQUIRIES VIEW */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Client Communications Hub</h2>
                <p className="text-xs text-slate-400">Browse incoming contract proposals and consultation briefs submitted via the website contact form.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2 border-b border-slate-800/50 pb-2">
                        <div>
                          <h4 className="font-semibold text-white text-xs">{inq.name}</h4>
                          <a href={`mailto:${inq.email}`} className="text-[10px] text-indigo-400 hover:underline">{inq.email}</a>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">{new Date(inq.timestamp).toLocaleString()}</span>
                      </div>
                      
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Subject</span>
                        <p className="text-xs font-semibold text-slate-200">{inq.subject}</p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Brief Message</span>
                        <p className="text-xs text-slate-400 bg-slate-950/50 p-3 rounded-lg border border-slate-800/40 leading-relaxed font-sans">{inq.message}</p>
                      </div>
                    </div>

                    <a 
                      id={`reply-${inq.id}`}
                      href={`mailto:${inq.email}?subject=RE: ${encodeURIComponent(inq.subject)}`}
                      className="inline-flex self-start items-center gap-1.5 text-[10px] font-semibold text-white bg-slate-800 hover:bg-slate-700 py-1.5 px-3 rounded-lg transition-colors"
                    >
                      <span>Draft Email Response</span>
                    </a>
                  </div>
                ))}

                {inquiries.length === 0 && (
                  <div className="col-span-2 py-16 border border-dashed border-slate-800 rounded-xl text-center">
                    <p className="text-xs text-slate-500">No customer contact submissions currently in database.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: BRANDING CONFIGURATOR */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Dynamic Branding Configurator</h2>
                <p className="text-xs text-slate-400">Modify the business profile in real-time. Changes propagate to the main navigation header and hero assets instantly.</p>
              </div>

              <form id="branding-form" onSubmit={handleSaveBranding} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-xl space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Business Name</label>
                    <input
                      id="brand-name-input"
                      type="text"
                      value={brandingForm.name}
                      onChange={(e) => setBrandingForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. TechNovate Hub"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Symbolic Logo Icon</label>
                    <select
                      id="brand-logo-select"
                      value={brandingForm.logo}
                      onChange={(e) => setBrandingForm(prev => ({ ...prev, logo: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                    >
                      <option value="Terminal">Terminal Console &gt;_</option>
                      <option value="Code">Coding Tags &lt;/&gt;</option>
                      <option value="Cpu">Silicon Processor Chip [Cpu]</option>
                      <option value="Cloud">Cloud Services Database [Cloud]</option>
                      <option value="Shield">Information Cybersecurity [Shield]</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Main Hero Slogan / Headline</label>
                  <input
                    id="brand-slogan-input"
                    type="text"
                    value={brandingForm.slogan}
                    onChange={(e) => setBrandingForm(prev => ({ ...prev, slogan: e.target.value }))}
                    placeholder="e.g. Next-Gen Software Engineering & Cloud Solutions"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Corporate Email</label>
                    <input
                      id="brand-email-input"
                      type="email"
                      value={brandingForm.email}
                      onChange={(e) => setBrandingForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="e.g. info@technovate.io"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Corporate Phone Number</label>
                    <input
                      id="brand-phone-input"
                      type="text"
                      value={brandingForm.phone}
                      onChange={(e) => setBrandingForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="e.g. +254 700 123 456"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">Headquarters Address</label>
                  <input
                    id="brand-address-input"
                    type="text"
                    value={brandingForm.address}
                    onChange={(e) => setBrandingForm(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="e.g. Parklands, Nairobi, Kenya"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>

                <button
                  id="save-branding-btn"
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  <Check className="w-4 h-4" /> Save and Apply Brand Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: CONTENT MANAGEMENT */}
          {activeTab === 'content' && (
            <div className="space-y-8">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Portfolio & Testimonials Manager</h2>
                <p className="text-xs text-slate-400">Add work highlights and client reviews that appear on the public company profile.</p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <form id="add-project-form" onSubmit={handleSaveProject} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
                    <Briefcase className="w-4 h-4 text-indigo-400" /> Add Portfolio Project
                  </h3>
                  <div className="space-y-3.5">
                    <input value={newProject.title} onChange={(e) => setNewProject(prev => ({ ...prev, title: e.target.value }))} placeholder="Project title" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    <textarea value={newProject.description} onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))} placeholder="Project summary" rows={3} className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none resize-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <select value={newProject.category} onChange={(e) => setNewProject(prev => ({ ...prev, category: e.target.value }))} className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white focus:outline-none">
                        <option value="Web App">Web App</option>
                        <option value="Backend">Backend</option>
                        <option value="POS">POS</option>
                        <option value="Frontend">Frontend</option>
                      </select>
                      <input value={newProject.tags} onChange={(e) => setNewProject(prev => ({ ...prev, tags: e.target.value }))} placeholder="React, Node, Admin" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    </div>
                    <input value={newProject.image} onChange={(e) => setNewProject(prev => ({ ...prev, image: e.target.value }))} placeholder="Image URL (optional)" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    <input value={newProject.link} onChange={(e) => setNewProject(prev => ({ ...prev, link: e.target.value }))} placeholder="Link URL (optional)" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <Save className="w-3.5 h-3.5" /> Publish Project
                  </button>
                </form>

                <form id="add-testimonial-form" onSubmit={handleSaveTestimonial} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
                    <Star className="w-4 h-4 text-indigo-400" /> Add Client Testimonial
                  </h3>
                  <div className="space-y-3.5">
                    <input value={newTestimonial.name} onChange={(e) => setNewTestimonial(prev => ({ ...prev, name: e.target.value }))} placeholder="Client name" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input value={newTestimonial.role} onChange={(e) => setNewTestimonial(prev => ({ ...prev, role: e.target.value }))} placeholder="Role" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                      <input value={newTestimonial.company} onChange={(e) => setNewTestimonial(prev => ({ ...prev, company: e.target.value }))} placeholder="Company" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    </div>
                    <textarea value={newTestimonial.comment} onChange={(e) => setNewTestimonial(prev => ({ ...prev, comment: e.target.value }))} placeholder="What did they say?" rows={4} className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none resize-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input type="number" min="1" max="5" value={newTestimonial.rating} onChange={(e) => setNewTestimonial(prev => ({ ...prev, rating: Number(e.target.value) }))} className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                      <input value={newTestimonial.avatar} onChange={(e) => setNewTestimonial(prev => ({ ...prev, avatar: e.target.value }))} placeholder="Avatar URL" className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <Save className="w-3.5 h-3.5" /> Publish Review
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                  <h3 className="font-semibold text-white text-sm border-b border-slate-800 pb-2">Current Projects</h3>
                  <div className="mt-4 space-y-3">
                    {projects.map((project) => (
                      <div key={project.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{project.title}</p>
                          <p className="mt-1 text-xs text-slate-400">{project.description}</p>
                        </div>
                        <button onClick={() => handleDeleteProject(project.id)} className="text-slate-500 hover:text-rose-400 transition-colors" title="Remove project"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                    {projects.length === 0 && <p className="text-sm text-slate-500">No projects yet.</p>}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                  <h3 className="font-semibold text-white text-sm border-b border-slate-800 pb-2">Current Testimonials</h3>
                  <div className="mt-4 space-y-3">
                    {testimonials.map((testimonial) => (
                      <div key={testimonial.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-white">{testimonial.name}</p>
                            <p className="text-xs text-slate-500">{testimonial.role} · {testimonial.company}</p>
                          </div>
                          <button onClick={() => handleDeleteTestimonial(testimonial.id)} className="text-slate-500 hover:text-rose-400 transition-colors" title="Remove testimonial"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <p className="mt-2 text-xs text-slate-400">“{testimonial.comment}”</p>
                      </div>
                    ))}
                    {testimonials.length === 0 && <p className="text-sm text-slate-500">No testimonials yet.</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: MPESA DARAJA GATEWAY SETTINGS */}
          {activeTab === 'mpesa' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Safaricom Lipa Na M-Pesa Daraja Integration</h2>
                <p className="text-xs text-slate-400">Configure your authentic Safaricom developer keys here to execute live handset push requests.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Form config */}
                <form id="mpesa-config-form" onSubmit={handleSaveMpesa} className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="space-y-1.5 border-b border-slate-800 pb-3">
                    <h3 className="font-semibold text-white text-sm">Security & API Keys</h3>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Lipa Na M-Pesa Online uses standard Daraja certificates to authenticate client requests securely server-side. Browser queries never expose secrets.
                    </p>
                  </div>

                  {/* Mode switch */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/60 flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-semibold text-white">API Operating Mode</span>
                      <span className="block text-[10px] text-slate-400">Choose between the Sandbox Mock simulator or production endpoints</span>
                    </div>
                    <div className="flex gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                      <button
                        id="btn-mode-sandbox"
                        type="button"
                        onClick={() => setMpesaForm(prev => ({ ...prev, mpesaMode: 'sandbox' }))}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md uppercase tracking-wider transition-colors cursor-pointer ${mpesaForm.mpesaMode === 'sandbox' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        Sandbox Sim
                      </button>
                      <button
                        id="btn-mode-live"
                        type="button"
                        onClick={() => setMpesaForm(prev => ({ ...prev, mpesaMode: 'live' }))}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md uppercase tracking-wider transition-colors cursor-pointer ${mpesaForm.mpesaMode === 'live' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        Live M-Pesa
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Business Shortcode</label>
                        <input
                          id="shortcode-input"
                          type="text"
                          value={mpesaForm.shortcode}
                          onChange={(e) => setMpesaForm(prev => ({ ...prev, shortcode: e.target.value }))}
                          placeholder="e.g. 174379 (Sandbox standard)"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Safaricom Passkey</label>
                        <input
                          id="passkey-input"
                          type="password"
                          value={mpesaForm.passkey}
                          onChange={(e) => setMpesaForm(prev => ({ ...prev, passkey: e.target.value }))}
                          placeholder="Your Daraja LNM Passkey"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Daraja App Consumer Key</label>
                      <input
                        id="consumer-key-input"
                        type="password"
                        value={mpesaForm.consumerKey}
                        onChange={(e) => setMpesaForm(prev => ({ ...prev, consumerKey: e.target.value }))}
                        placeholder="Daraja Application Consumer Key"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Daraja App Consumer Secret</label>
                      <input
                        id="consumer-secret-input"
                        type="password"
                        value={mpesaForm.consumerSecret}
                        onChange={(e) => setMpesaForm(prev => ({ ...prev, consumerSecret: e.target.value }))}
                        placeholder="Daraja Application Consumer Secret"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    id="save-mpesa-btn"
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-6 rounded-none text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <Check className="w-4 h-4" /> Save Daraja Integration Keys
                  </button>
                </form>

                {/* Change Admin Dashboard Password Form */}
                <form id="change-admin-password-form" onSubmit={handleAdminPasswordChange} className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-none space-y-4">
                  <div className="space-y-1.5 border-b border-slate-800 pb-3">
                    <h3 className="font-semibold text-white text-sm flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-indigo-400" /> Administrative Access Passcode
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Update the secure passcode used to prevent unauthorized staff or users from opening this back-office console.
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">New Administrator Passcode</label>
                    <input
                      id="change-admin-passcode-input"
                      type="password"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="Enter new administrator password..."
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono tracking-widest"
                    />
                  </div>

                  <button
                    id="update-admin-pass-btn"
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-none text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <Save className="w-4 h-4" /> Update Admin Passcode
                  </button>
                </form>

                {/* Integration Help Card */}
                <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-none space-y-4">
                  <h3 className="font-semibold text-white text-xs border-b border-slate-800 pb-2 uppercase tracking-wide text-indigo-400">
                    Integration Credentials Checklist
                  </h3>
                  
                  <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed">
                    <p>To acquire these API credentials and test live payments:</p>
                    
                    <ol className="list-decimal list-inside space-y-2 font-sans">
                      <li>Sign up at the <a href="https://developer.safaricom.co.ke/" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Safaricom Daraja Portal</a></li>
                      <li>Create a test application under "My Apps" to generate your **Consumer Key** and **Consumer Secret**.</li>
                      <li>Use the pre-configured sandbox **Shortcode: 174379** and sandbox **Passkey** for simple mock validation or enter live organization codes!</li>
                      <li>Make sure to save your settings to the server using the form.</li>
                    </ol>

                    <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-none space-y-2">
                      <span className="block font-semibold text-white text-[11px] flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Webhook Callbacks Info
                      </span>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-mono">
                        Safaricom requires a secure SSL Callback URL to relay transaction completion payloads. Our endpoint is fully exposed at:
                        <span className="block text-indigo-400 mt-1 select-all break-all bg-slate-900 p-1.5 rounded border border-slate-800">
                          {window.location.origin}/api/mpesa/callback
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: MULTI-ADMIN ACCOUNTS MANAGEMENT */}
          {activeTab === 'admins' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-display font-semibold text-white">Administrator Accounts</h2>
                <p className="text-xs text-slate-400">Manage administrative profiles, add staff members, and assign access credentials.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* List of current administrators */}
                <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-none space-y-4">
                  <div className="space-y-1 border-b border-slate-800 pb-3">
                    <h3 className="font-semibold text-white text-sm">Active Administrator Profiles</h3>
                    <p className="text-[10px] text-slate-500">The following users have complete configuration and financial audit access.</p>
                  </div>

                  <div className="space-y-3">
                    {adminsList.map((adm) => (
                      <div key={adm.id} className="p-4 bg-slate-950 border border-slate-800/80 flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="block text-xs font-bold text-white">{adm.name}</span>
                          <span className="block text-[10px] text-indigo-400 font-mono">@{adm.username}</span>
                          <span className="block text-[9px] text-slate-500 font-mono">
                            Registered: {adm.createdAt ? new Date(adm.createdAt).toLocaleString() : 'System Default'}
                          </span>
                        </div>
                        
                        <div>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(adm.id)}
                            disabled={adminsList.length <= 1}
                            className={`p-2 rounded-none transition-colors border ${adminsList.length <= 1 ? 'border-slate-800 text-slate-600 cursor-not-allowed' : 'border-rose-900/40 hover:bg-rose-950/40 text-rose-400 hover:text-rose-300 cursor-pointer'}`}
                            title={adminsList.length <= 1 ? "Cannot delete the sole admin account" : "Delete Administrator"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form to add another administrator */}
                <form id="add-admin-form" onSubmit={handleAddAdmin} className="lg:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-none space-y-4">
                  <div className="space-y-1 border-b border-slate-800 pb-3">
                    <h3 className="font-semibold text-white text-sm">Add New Administrator</h3>
                    <p className="text-[10px] text-slate-500">Provide personal details and specify their access password.</p>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                      <input
                        id="new-admin-name-input"
                        type="text"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Username</label>
                      <input
                        id="new-admin-username-input"
                        type="text"
                        value={newAdminUsername}
                        onChange={(e) => setNewAdminUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                        placeholder="e.g. johndoe"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">Access Password</label>
                      <input
                        id="new-admin-password-input"
                        type="password"
                        value={newAdminPasswordText}
                        onChange={(e) => setNewAdminPasswordText(e.target.value)}
                        placeholder="Create staff password"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono"
                        required
                      />
                    </div>
                  </div>

                  <button
                    id="submit-add-admin-btn"
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-none text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <Plus className="w-4 h-4" /> Add Administrator Account
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
      )}
    </div>
  );
}

// Helpers
function LoaderSpin() {
  return (
    <div className="w-8 h-8 rounded-full border-2 border-indigo-600/20 border-t-indigo-500 animate-spin" />
  );
}
