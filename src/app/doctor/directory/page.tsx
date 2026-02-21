'use client';

import React, { useState } from 'react';
import { Search, Filter, User, MoreVertical, ChevronRight, Hash, Activity, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PatientDirectory() {
    const router = useRouter();
    const ALL_PATIENTS = [
        { id: '101', name: 'Alice Walker', age: 45, lastVisit: '2023-10-12', condition: 'Hypertension', status: 'Stable' },
        { id: '102', name: 'Bob Chen', age: 34, lastVisit: '2023-11-05', condition: 'Asthma', status: 'Follow-up' },
        { id: '103', name: 'Clara Oswald', age: 29, lastVisit: '2023-11-20', condition: 'Anxiety', status: 'Critical' },
        { id: '104', name: 'James Wilson', age: 52, lastVisit: '2023-12-01', condition: 'Type 2 Diabetes', status: 'Stable' },
    ];

    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string | null>(null);
    const [showFilter, setShowFilter] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const perPage = 3;

    const filtered = ALL_PATIENTS.filter(p => {
        const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.includes(searchQuery) || p.condition.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = !filterStatus || p.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    const totalPages = Math.ceil(filtered.length / perPage);
    const paginated = filtered.slice((page - 1) * perPage, page * perPage);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Critical': return 'bg-red-100 text-red-600 ring-red-500/20';
            case 'Follow-up': return 'bg-amber-100 text-amber-600 ring-amber-500/20';
            case 'Stable': return 'bg-green-100 text-green-600 ring-green-500/20';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight text-center md:text-left">Patient Directory</h1>
                        <p className="text-slate-500 font-medium mt-1 text-center md:text-left">Access and manage clinical records for your patient panel.</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="relative flex-1 md:flex-none">
                            <Search className="absolute left-4 top-3 text-slate-400 w-5 h-5" />
                            <input
                                type="search"
                                placeholder="Search by name, ID or condition..."
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                                className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none w-full md:w-80 shadow-sm"
                            />
                        </div>
                        <div className="relative">
                            <button
                                onClick={() => setShowFilter(!showFilter)}
                                className={`flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm ${filterStatus ? 'ring-2 ring-blue-500' : ''}`}
                            >
                                <Filter size={18} />
                                {filterStatus || 'Filter'}
                            </button>
                            {showFilter && (
                                <div className="absolute right-0 top-14 w-48 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                                    <button onClick={() => { setFilterStatus(null); setShowFilter(false); setPage(1); }} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl">All Statuses</button>
                                    <button onClick={() => { setFilterStatus('Stable'); setShowFilter(false); setPage(1); }} className="w-full text-left px-4 py-3 text-sm font-medium text-green-700 hover:bg-green-50">Stable</button>
                                    <button onClick={() => { setFilterStatus('Follow-up'); setShowFilter(false); setPage(1); }} className="w-full text-left px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-50">Follow-up</button>
                                    <button onClick={() => { setFilterStatus('Critical'); setShowFilter(false); setPage(1); }} className="w-full text-left px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-50 rounded-b-xl">Critical</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Directory Content */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        <div className="flex items-center gap-2">
                                            <Hash size={14} />
                                            Patient ID
                                        </div>
                                    </th>
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Name & Age</th>
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        <div className="flex items-center gap-2">
                                            <Activity size={14} />
                                            Primary Condition
                                        </div>
                                    </th>
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Clinical Status</th>
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        <div className="flex items-center gap-2">
                                            <Calendar size={14} />
                                            Last Visit
                                        </div>
                                    </th>
                                    <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginated.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/80 transition-all group">
                                        <td className="px-6 py-6 font-mono text-xs font-bold text-slate-400">#{p.id}</td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors">
                                                    <User size={20} />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{p.name}</div>
                                                    <div className="text-xs text-slate-400 font-medium mt-0.5">{p.age} years old</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="text-sm font-bold text-slate-700 tracking-tight">{p.condition}</div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ring-1 ${getStatusStyle(p.status)}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-sm text-slate-500 font-medium lowercase tracking-tight">{p.lastVisit}</td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all relative">
                                                <button
                                                    onClick={() => router.push(`/doctor/consultation/${p.id}`)}
                                                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                                                >
                                                    View Chart
                                                    <ChevronRight size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                                                    className="p-2 text-slate-300 hover:text-slate-600 transition-colors"
                                                >
                                                    <MoreVertical size={18} />
                                                </button>
                                                {openMenuId === p.id && (
                                                    <div className="absolute right-0 top-10 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                                                        <button onClick={() => { router.push(`/doctor/consultation/${p.id}`); setOpenMenuId(null); }} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl">Start Consultation</button>
                                                        <button onClick={() => { alert(`Patient ${p.name} (ID: ${p.id}) details exported.`); setOpenMenuId(null); }} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-b-xl">Export Record</button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Counter / Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Showing {paginated.length} of {filtered.length} patients (Page {page}/{totalPages || 1})</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page <= 1}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-400 hover:text-slate-900 transition-colors disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-900 hover:bg-slate-50 transition-colors shadow-sm ring-1 ring-slate-100 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

