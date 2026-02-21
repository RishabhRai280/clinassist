'use client';

import React, { useState } from 'react';
import { useDoctorData } from '@/hooks/useDoctorData';
import { DoctorStatCard } from '@/components/doctor/DoctorStatCard';
import { TriageAlertPanel } from '@/components/doctor/TriageAlertPanel';
import { UpcomingVisitCard } from '@/components/doctor/UpcomingVisitCard';
import { Calendar, Search, Filter, Plus, Bell, Settings, ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DoctorDashboard() {
    const doctor = useDoctorData();
    const router = useRouter();
    const [showNotifications, setShowNotifications] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const MOCK_NOTIFICATIONS = [
        { id: 1, text: 'Triage alert: David Miller — Chest Pain', time: '2 min ago', urgent: true },
        { id: 2, text: 'Lab results ready for Alice Walker', time: '15 min ago', urgent: false },
        { id: 3, text: 'New appointment request from Bruce Wayne', time: '1 hour ago', urgent: false },
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* 1. Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            Good morning, <span className="text-blue-600">{doctor.name}</span>
                        </h1>
                        <p className="text-slate-500 mt-1 font-medium">You have {doctor.upcoming.length} patients scheduled for today.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative hidden md:block">
                            <Search className="absolute left-4 top-3 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search patients or records..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && searchQuery.trim()) router.push('/doctor/directory'); }}
                                className="pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none w-64 shadow-sm"
                            />
                        </div>
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-colors relative shadow-sm"
                            >
                                <Bell size={20} />
                                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                            </button>

                            {/* Notifications Dropdown */}
                            {showNotifications && (
                                <div className="absolute right-0 top-14 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50">
                                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                        <h3 className="font-bold text-slate-800">Notifications</h3>
                                        <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                                            <X size={18} />
                                        </button>
                                    </div>
                                    <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
                                        {MOCK_NOTIFICATIONS.map(n => (
                                            <div key={n.id} className="p-4 hover:bg-slate-50 transition-colors cursor-pointer">
                                                <p className={`text-sm font-medium ${n.urgent ? 'text-red-700' : 'text-slate-700'}`}>{n.text}</p>
                                                <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DoctorStatCard label="Active Patients" value={doctor.stats.activePatients} icon="users" trend="+4.2%" />
                    <DoctorStatCard label="Consultations" value={doctor.stats.consultationsToday} icon="consult" trend="On Track" />
                    <DoctorStatCard label="Pending Triage" value={doctor.stats.appointmentsPending} icon="pending" />
                    <DoctorStatCard label="Avg. Triage Time" value={doctor.stats.avgTriageTime} icon="time" trend="-15%" />
                </div>

                {/* 3. Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column: Alerts & Triage */}
                    <div className="lg:col-span-4 h-full">
                        <TriageAlertPanel alerts={doctor.alerts} />
                    </div>

                    {/* Right Column: Schedule & Quick Actions */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Schedule Section */}
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-100 p-2 rounded-xl">
                                        <Calendar className="text-blue-600 w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Today's Schedule</h2>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => alert('Filter options: Show All / Emergency Only / Telehealth Only — Coming soon!')}
                                        className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors"
                                    >
                                        <Filter size={18} className="text-slate-400" />
                                    </button>
                                    <button
                                        onClick={() => router.push('/doctor/appointments')}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                                    >
                                        Full Schedule
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {doctor.upcoming.map((app) => (
                                    <UpcomingVisitCard key={app.id} appointment={app} />
                                ))}

                                <button
                                    onClick={() => router.push('/doctor/appointments')}
                                    className="border-2 border-dashed border-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-200 hover:text-blue-500 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 group-hover:bg-blue-50 transition-colors">
                                        <Plus size={24} />
                                    </div>
                                    <span className="text-sm font-bold uppercase tracking-widest">Add Emergency</span>
                                </button>
                            </div>
                        </div>

                        {/* Quick Directory Snippet */}
                        <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl shadow-slate-200 flex flex-col md:flex-row justify-between items-center gap-8 group">
                            <div className="space-y-4 max-w-md">
                                <h2 className="text-2xl font-bold tracking-tight">Patient Directory</h2>
                                <p className="text-slate-400 font-medium">
                                    Access full clinical histories, historical lab results, and AI-predicted health trends for your entire patient panel.
                                </p>
                                <Link
                                    href="/doctor/directory"
                                    className="inline-flex items-center gap-2 text-blue-400 font-bold hover:text-blue-300 group/link"
                                >
                                    Browse Directory
                                    <ChevronRight size={18} className="group-hover/link:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                            <div className="hidden md:grid grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map(idx => (
                                    <div key={idx} className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-blue-500/50 transition-colors">
                                        <Settings className="text-white/20 w-8 h-8" />
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
