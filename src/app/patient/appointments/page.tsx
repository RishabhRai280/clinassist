export default function PatientAppointments() {
    const UPCOMING = [
        { id: 1, doctor: 'Dr. Smith', date: 'Oct 24, 2023', time: '10:00 AM', reason: 'Annual Checkup' }
    ];

    const PAST = [
        { id: 2, doctor: 'Dr. Adams', date: 'Sep 10, 2023', time: '02:30 PM', reason: 'Flu Symptoms' }
    ];

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-800">My Appointments</h1>

            <div>
                <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Upcoming Appointments
                </h2>
                <div className="grid gap-4">
                    {UPCOMING.map(app => (
                        <div key={app.id} className="bg-white p-6 rounded-lg shadow-sm border flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-l-4 border-l-blue-500">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">{app.doctor}</h3>
                                <p className="text-slate-600 text-sm mt-1">{app.reason}</p>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold text-slate-800">{app.date}</div>
                                <div className="text-sm text-slate-500">{app.time}</div>
                            </div>
                            <button className="sm:ml-4 border border-slate-300 text-slate-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-50">
                                Cancel
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h2 className="text-lg font-semibold text-slate-700 mb-4">Past Appointments</h2>
                <div className="grid gap-4">
                    {PAST.map(app => (
                        <div key={app.id} className="bg-slate-50 p-6 rounded-lg border flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                            <div>
                                <h3 className="text-lg font-medium text-slate-700">{app.doctor}</h3>
                                <p className="text-slate-500 text-sm mt-1">{app.reason}</p>
                            </div>
                            <div className="text-right">
                                <div className="font-medium text-slate-600">{app.date}</div>
                                <div className="text-sm text-slate-400">{app.time}</div>
                            </div>
                            <button className="sm:ml-4 text-blue-600 text-sm font-medium hover:underline">
                                View Summary
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
