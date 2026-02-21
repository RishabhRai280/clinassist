'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, User, ChevronRight, AlertTriangle, CheckCircle2, MoreVertical, Play, Calendar } from 'lucide-react';

export default function DoctorAppointments() {
    const [appointments, setAppointments] = useState([
        { id: '501', time: '09:00 AM', patient: 'Sarah Connor', type: 'Emergency', priority: 'High', waitTime: '15m', status: 'Waiting' },
        { id: '502', time: '10:30 AM', patient: 'John Wick', type: 'Follow-up', priority: 'Low', waitTime: '5m', status: 'In Progress' },
        { id: '503', time: '11:15 AM', patient: 'Bruce Wayne', type: 'Consultation', priority: 'Medium', waitTime: '0m', status: 'Upcoming' },
    ]);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const getPriorityBadge = (priority: string) => {
        switch (priority) {
            case 'High': return 'bg-red-100 text-red-600 ring-red-500/20';
            case 'Medium': return 'bg-amber-100 text-amber-600 ring-amber-500/20';
            case 'Low': return 'bg-green-100 text-green-600 ring-green-500/20';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'In Progress': return <Play size={14} className="text-blue-500 animate-pulse" />;
            case 'Waiting': return <Clock size={14} className="text-amber-500" />;
            case 'Upcoming': return <Calendar size={14} className="text-slate-400" />;
            default: return <CheckCircle2 size={14} />;
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Triage & Appointments</h1>
                        <p className="text-slate-500 font-medium mt-1">Manage your daily consultation queue and emergency triage.</p>
                    </div>
                    <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-3 pr-2">Total Queue</span>
                        <span className="bg-blue-600 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm shadow-lg shadow-blue-100">
                            {appointments.length}
                        </span>
                    </div>
                </div>

                {/* Queue Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="bg-red-50 p-3 rounded-xl">
                            <AlertTriangle className="text-red-600" size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Urgent</p>
                            <p className="text-lg font-bold text-slate-900">1 Patient</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="bg-amber-50 p-3 rounded-xl">
                            <Clock className="text-amber-600" size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg. Wait</p>
                            <p className="text-lg font-bold text-slate-900">12 mins</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="bg-green-50 p-3 rounded-xl">
                            <CheckCircle2 className="text-green-600" size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed</p>
                            <p className="text-lg font-bold text-slate-900">8 Today</p>
                        </div>
                    </div>
                </div>

                {/* Main Queue */}
                <div className="grid gap-4">
                    {appointments.map(app => (
                        <div key={app.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between hover:shadow-md transition-all group border-l-4 border-l-transparent hover:border-l-blue-600">
                            <div className="flex flex-col md:flex-row items-center gap-8 w-full">
                                {/* Time & Status */}
                                <div className="flex flex-col items-center md:items-start shrink-0">
                                    <div className="text-xl font-black text-slate-900 tracking-tight">{app.time}</div>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        {getStatusIcon(app.status)}
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{app.status}</span>
                                    </div>
                                </div>

                                <div className="hidden md:block w-px h-12 bg-slate-100"></div>

                                {/* Patient Info */}
                                <div className="flex-1 text-center md:text-left">
                                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                                        <h3 className="text-lg font-bold text-slate-800 tracking-tight">{app.patient}</h3>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ring-1 ${getPriorityBadge(app.priority)}`}>
                                            {app.priority} Priority
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                            <User size={14} className="text-slate-400" />
                                            {app.type}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                                            Wait: <span className="text-slate-900 font-bold">{app.waitTime}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-4 mt-6 md:mt-0 w-full md:w-auto">
                                    <Link
                                        href={`/doctor/consultation/${app.id}`}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 group/btn"
                                    >
                                        {app.status === 'In Progress' ? 'Resume' : 'Start Consultation'}
                                        <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                    </Link>
                                    <button
                                        onClick={() => setOpenMenuId(openMenuId === app.id ? null : app.id)}
                                        className="p-3 text-slate-300 hover:text-slate-600 transition-colors bg-slate-50 rounded-xl relative"
                                    >
                                        <MoreVertical size={20} />
                                    </button>
                                    {openMenuId === app.id && (
                                        <div className="absolute right-0 top-12 w-48 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                                            <button
                                                onClick={() => { setAppointments(prev => prev.map(a => a.id === app.id ? { ...a, status: 'Upcoming', priority: 'High' } : a)); setOpenMenuId(null); }}
                                                className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
                                            >
                                                Mark as Urgent
                                            </button>
                                            <button
                                                onClick={() => { if (confirm(`Cancel appointment for ${app.patient}?`)) { setAppointments(prev => prev.filter(a => a.id !== app.id)); } setOpenMenuId(null); }}
                                                className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-b-xl"
                                            >
                                                Cancel Appointment
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-8 py-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Emergency</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Session</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

