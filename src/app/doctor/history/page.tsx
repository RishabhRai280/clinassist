'use client';
import { useState } from 'react';

export default function DoctorHistory() {
    const [history, setHistory] = useState([
        { id: 'T-001', date: '2023-11-20', patient: 'Rishabh Rai', condition: 'Anxiety Assessment', status: 'Pending Sync' },
        { id: 'T-002', date: '2023-11-19', patient: 'Pratik Bhopi', condition: 'Asthma Follow-up', status: 'Synced' },
        { id: 'T-003', date: '2023-11-18', patient: 'Sakshi Deshmukh', condition: 'Routine Checkup', status: 'Synced' },
    ]);


    const handleSync = (id: string) => {
        setHistory(prev => prev.map(item =>
            item.id === id ? { ...item, status: 'Synced' } : item
        ));
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">History & EMR Sync</h1>
            <p className="text-slate-600">Review past consultation transcripts and push data to your external EMR system.</p>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b">
                            <th className="p-4 text-sm font-semibold text-slate-600">Transcript ID</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Date</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Patient</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Subject/Condition</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Sync Status</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map((item) => (
                            <tr key={item.id} className="border-b last:border-0 hover:bg-slate-50">
                                <td className="p-4 text-sm text-slate-500 font-mono">{item.id}</td>
                                <td className="p-4 text-sm text-slate-600">{item.date}</td>
                                <td className="p-4 text-sm font-medium text-slate-800">{item.patient}</td>
                                <td className="p-4 text-sm text-slate-600">{item.condition}</td>
                                <td className="p-4">
                                    {item.status === 'Synced' ? (
                                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold flex items-center w-max gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                            Synced
                                        </span>
                                    ) : (
                                        <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-bold flex items-center w-max gap-1">
                                            Pending Sync
                                        </span>
                                    )}
                                </td>
                                <td className="p-4">
                                    {item.status === 'Pending Sync' ? (
                                        <button
                                            onClick={() => handleSync(item.id)}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium border border-blue-600 rounded px-2 py-1 hover:bg-blue-50 transition-colors"
                                        >
                                            Sync to EMR
                                        </button>
                                    ) : (
                                        <button className="text-slate-400 text-sm font-medium cursor-not-allowed border border-slate-300 rounded px-2 py-1" disabled>
                                            Synced
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
