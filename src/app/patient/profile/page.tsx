'use client';

import React, { useState, useRef } from 'react';
import { User, Mail, Phone, MapPin, Globe, Shield, Bell, Eye, Save, Camera } from 'lucide-react';

export default function PatientProfile() {
    const [language, setLanguage] = useState('English');
    const [notifications, setNotifications] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [saved, setSaved] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fullName, setFullName] = useState('Ranjeet Choudhary');
    const [email, setEmail] = useState('ranjeet.choudhary@example.com');
    const [phone, setPhone] = useState('+91 98765 43210');
    const [bloodGroup, setBloodGroup] = useState('O Positive (O+)');

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setAvatarPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const LANGUAGES = [
        { name: 'English', flag: '🇺🇸' },
        { name: 'Spanish', flag: '🇪🇸' },
        { name: 'Hindi', flag: '🇮🇳' },
        { name: 'Yoruba', flag: '🇳🇬' }
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header & Avatar */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50" />

                    <div className="relative">
                        <div
                            onClick={handleAvatarClick}
                            className="w-32 h-32 rounded-3xl bg-slate-100 flex items-center justify-center border-4 border-white shadow-lg overflow-hidden relative group cursor-pointer"
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User size={64} className="text-slate-300 group-hover:scale-110 transition-transform" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Camera className="text-white" />
                            </div>
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-full" title="Profile Verified" />
                    </div>

                    <div className="text-center md:text-left space-y-2 flex-1">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ranjeet Choudhary</h1>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 uppercase tracking-wider">
                                Patient ID: #8291
                            </span>
                        </div>
                        <p className="text-slate-500 font-medium max-w-md">
                            Manage your personal information, language preferences, and clinical accessibility settings.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Settings Sidebar */}
                    <div className="md:col-span-1 space-y-4">
                        {[
                            { icon: User, label: 'Personal Details' },
                            { icon: Globe, label: 'Language & Region' },
                            { icon: Bell, label: 'Notifications' },
                            { icon: Shield, label: 'Privacy & Security' },
                            { icon: Eye, label: 'Accessibility' }
                        ].map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveTab(idx)}
                                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm transition-all ${activeTab === idx
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 translate-x-1'
                                    : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
                                    }`}
                            >
                                <item.icon size={20} />
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* Main Form Area */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Personal Details Form */}
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-slate-900 mb-6">Personal Information</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-4 top-3.5 text-slate-400" />
                                        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
                                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone size={18} className="absolute left-4 top-3.5 text-slate-400" />
                                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Blood Group</label>
                                    <div className="relative">
                                        <Shield size={18} className="absolute left-4 top-3.5 text-slate-400" />
                                        <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800 appearance-none">
                                            <option>O Positive (O+)</option>
                                            <option>A Positive (A+)</option>
                                            <option>B Positive (B+)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Language Preferences */}
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-slate-900">Translation Settings</h2>
                                <Globe className="text-blue-500" />
                            </div>
                            <p className="text-sm text-slate-500 font-medium mb-6 leading-relaxed">
                                Select your preferred language. AI-generated meeting summaries and care instructions will be automatically translated.
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {LANGUAGES.map((lang) => (
                                    <button
                                        key={lang.name}
                                        onClick={() => setLanguage(lang.name)}
                                        className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${language === lang.name
                                            ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-500/10'
                                            : 'border-slate-100 hover:border-slate-200'
                                            }`}
                                    >
                                        <span className="text-2xl">{lang.flag}</span>
                                        <span className={`text-xs font-bold ${language === lang.name ? 'text-blue-700' : 'text-slate-600'}`}>
                                            {lang.name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Save Action */}
                        {saved && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl text-sm font-bold">
                                ✓ Profile changes saved successfully.
                            </div>
                        )}
                        <div className="flex gap-4">
                            <button
                                onClick={handleSave}
                                className="flex-1 flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all group"
                            >
                                <Save size={20} className="group-hover:scale-110 transition-transform" />
                                Save Profile Changes
                            </button>
                            <button
                                onClick={() => { setFullName('Ranjeet Choudhary'); setEmail('ranjeet.choudhary@example.com'); setPhone('+91 98765 43210'); setBloodGroup('O Positive (O+)'); setLanguage('English'); }}
                                className="px-8 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
