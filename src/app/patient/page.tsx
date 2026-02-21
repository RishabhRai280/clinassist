'use client';

import React, { useState } from 'react';
import { usePatientData } from '@/hooks/usePatientData';
import { VitalCard } from '@/components/patient/VitalCard';
import { HealthScore } from '@/components/patient/HealthScore';
import { AIInsights } from '@/components/patient/AIInsights';
import { Calendar, ChevronRight, MessageSquare, ArrowUpRight, Clock, Star } from 'lucide-react';
import Link from 'next/link';

export default function PatientDashboard() {
    const patient = usePatientData();
    const [activeView, setActiveView] = useState<'today' | 'history'>('today');

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* 1. Welcome Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                        Welcome back, <span className="text-blue-600">{patient.name.split(' ')[0]}</span>.
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium text-lg">Your health dashboard is up to date.</p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
                    <button
                        onClick={() => setActiveView('today')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === 'today' ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                    >Today</button>
                    <button
                        onClick={() => setActiveView('history')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === 'history' ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                    >History</button>
                </div>
            </div>

            {/* 2. Top Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {patient.vitals.slice(0, 4).map((vital, idx) => (
                    <VitalCard key={idx} vital={vital} />
                ))}
            </div>

            {/* 3. Main Dashboard Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Health Score & AI */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <HealthScore score={patient.healthScore} />
                        <AIInsights insights={patient.insights} />
                    </div>

                    {/* Ongoing Care Plan Snippet */}
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                            <Star size={80} className="text-blue-600" />
                        </div>
                        <div className="relative z-10">
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Ongoing Care Plan</h2>
                            <p className="text-slate-500 font-medium mb-6">Following your last visit on Oct 20th.</p>

                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-[200px] p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Medication</div>
                                    <p className="font-bold text-slate-800 text-sm">Amoxicillin 250mg</p>
                                    <p className="text-xs text-slate-500 mt-1">Take with food • Next: 2:00 PM</p>
                                </div>
                                <div className="flex-1 min-w-[200px] p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Activity Rest</div>
                                    <p className="font-bold text-slate-800 text-sm">Resting State Hub</p>
                                    <p className="text-xs text-slate-500 mt-1">Status: Stable • Goal: 48h</p>
                                </div>
                            </div>

                            <Link href="/patient/care-plan" className="inline-flex items-center gap-2 mt-6 text-blue-600 font-bold hover:underline group/link">
                                View Full Care Plan
                                <ChevronRight size={18} className="group-hover/link:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Right Column: Appointments & Activity */}
                <div className="lg:col-span-4 space-y-8">
                    {/* Compact Appointment Card */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-slate-800">Next Visit</h2>
                            <Calendar className="text-blue-500 w-5 h-5" />
                        </div>

                        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 mb-6">
                            <div className="flex gap-4 mb-4">
                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center font-black text-blue-600 flex-col leading-none">
                                    <span className="text-lg">24</span>
                                    <span className="text-[10px] uppercase">Oct</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 text-sm">Dr. Sarah Wilson</h3>
                                    <p className="text-xs text-slate-500">Cardiology Checkup</p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold px-1">
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Clock size={14} />
                                    10:00 AM
                                </div>
                                <span className="text-blue-600 bg-white border border-blue-100 px-2.5 py-1 rounded-lg">In-Person</span>
                            </div>
                        </div>

                        <Link href="/patient/appointments" className="w-full py-3 px-4 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 group">
                            Manage Schedule
                            <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </Link>
                    </div>

                    {/* Quick Support Card */}
                    <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl shadow-slate-200">
                        <div className="bg-blue-500/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
                            <MessageSquare className="text-blue-400" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">Need Assistance?</h3>
                        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                            Have questions about your care plan or medications? Reach out to your health coordinator.
                        </p>
                        <button
                            onClick={() => alert('Secure chat feature coming soon. Your messages will be end-to-end encrypted.')}
                            className="w-full py-3 bg-white text-slate-900 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors"
                        >
                            Start Secure Chat
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
