'use client';

import React from 'react';
import { Calendar, Clock, User, ChevronRight, Plus, MapPin, Video, FileText, ArrowUpRight } from 'lucide-react';

export default function PatientAppointments() {
    const UPCOMING = [
        {
            id: 1,
            doctor: 'Dr. Sarah Wilson',
            specialty: 'Cardiologist',
            date: 'Oct 24, 2024',
            time: '10:00 AM',
            reason: 'Annual Heart Checkup',
            type: 'In-person',
            status: 'Confirmed'
        },
        {
            id: 2,
            doctor: 'Dr. Michael Chen',
            specialty: 'Dermatologist',
            date: 'Nov 02, 2024',
            time: '02:30 PM',
            reason: 'Skin Biopsy Follow-up',
            type: 'Telehealth',
            status: 'Pending'
        }
    ];

    const PAST = [
        { id: 3, doctor: 'Dr. Sarah Wilson', date: 'Sep 10, 2024', time: '09:15 AM', reason: 'Flu Symptoms', status: 'Completed' },
        { id: 4, doctor: 'Dr. James Bond', date: 'Aug 15, 2024', time: '11:45 AM', reason: 'Routine Screening', status: 'Completed' }
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Appointments</h1>
                        <p className="text-slate-500 font-medium">Manage your schedule and connect with your care team.</p>
                    </div>
                    <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 group">
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        Book Appointment
                    </button>
                </div>

                {/* Main Content */}
                <div className="space-y-10">
                    {/* Upcoming Section */}
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                            <h2 className="text-xl font-bold text-slate-800">Upcoming Visits</h2>
                            <span className="bg-blue-100 text-blue-600 text-xs font-black px-2.5 py-1 rounded-full uppercase ml-1">
                                {UPCOMING.length} Active
                            </span>
                        </div>

                        <div className="grid gap-6">
                            {UPCOMING.map(app => (
                                <div key={app.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-pointer relative overflow-hidden">
                                    <div className={`absolute top-0 left-0 w-1.5 h-full ${app.status === 'Confirmed' ? 'bg-green-500' : 'bg-amber-500'}`} />

                                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                                        <div className="flex gap-5">
                                            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                                                <User size={32} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">{app.doctor}</h3>
                                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${app.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                                        }`}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                                <p className="text-blue-600 text-xs font-bold uppercase tracking-widest mb-2">{app.specialty}</p>
                                                <p className="text-slate-500 text-sm font-medium">{app.reason}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 lg:border-l lg:pl-8 border-slate-100">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                                                    <Calendar size={16} className="text-slate-400" />
                                                    {app.date}
                                                </div>
                                                <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                                                    <Clock size={16} className="text-slate-400" />
                                                    {app.time}
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <div className={`flex items-center gap-2 text-sm font-bold ${app.type === 'Telehealth' ? 'text-purple-600' : 'text-slate-700'}`}>
                                                    {app.type === 'Telehealth' ? <Video size={16} /> : <MapPin size={16} />}
                                                    {app.type}
                                                </div>
                                                <button className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest">
                                                    Cancel Visit
                                                </button>
                                            </div>
                                            <ChevronRight size={24} className="text-slate-200 group-hover:text-blue-500 group-hover:translate-x-1 transition-all hidden sm:block" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Past Section */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-800 mb-6 px-1">Medical History</h2>
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
                            {PAST.map(app => (
                                <div key={app.id} className="p-5 flex flex-col sm:flex-row justify-between items-center gap-4 hover:bg-slate-50/50 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors">
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{app.doctor}</h3>
                                            <p className="text-xs text-slate-500 font-medium">{app.reason} • {app.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase">{app.status}</span>
                                        <button className="flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700">
                                            Summary
                                            <ArrowUpRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

