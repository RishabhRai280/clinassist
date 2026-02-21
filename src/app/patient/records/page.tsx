export default function PatientRecords() {
    const REPORTS = [
        { id: 1, type: 'Blood Work', date: '2023-09-12', doctor: 'Dr. Smith' },
        { id: 2, type: 'X-Ray (Chest)', date: '2023-05-04', doctor: 'Dr. Jones' },
    ];

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-800">Health Records</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Vital Tracker */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Vitals Tracker</h2>
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-sm font-medium text-slate-700">Blood Pressure</span>
                                <span className="text-sm text-green-600 font-medium">120/80 - Normal</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{ width: '50%' }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-sm font-medium text-slate-700">Heart Rate</span>
                                <span className="text-sm text-blue-600 font-medium">72 BPM</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '40%' }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-sm font-medium text-slate-700">Weight</span>
                                <span className="text-sm text-slate-600 font-medium">165 lbs</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                                <div className="bg-indigo-400 h-2 rounded-full" style={{ width: '60%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lab Reports */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Downloadable Reports</h2>
                    <div className="space-y-3">
                        {REPORTS.map(r => (
                            <div key={r.id} className="flex justify-between items-center p-3 hover:bg-slate-50 border rounded-md transition-colors">
                                <div>
                                    <div className="font-medium text-slate-800">{r.type}</div>
                                    <div className="text-xs text-slate-500">{r.date} • {r.doctor}</div>
                                </div>
                                <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-md">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
