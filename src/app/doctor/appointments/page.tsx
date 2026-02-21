import Link from 'next/link';

export default function DoctorAppointments() {
    const APPOINTMENTS = [
        { id: '501', time: '09:00 AM', patient: 'Sarah Connor', type: 'Emergency', priority: 'High' },
        { id: '502', time: '10:30 AM', patient: 'John Wick', type: 'Follow-up', priority: 'Low' },
        { id: '503', time: '11:15 AM', patient: 'Bruce Wayne', type: 'Consultation', priority: 'Medium' },
    ];

    const getPriorityBadge = (priority: string) => {
        switch (priority) {
            case 'High': return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-bold">Priority: High</span>;
            case 'Medium': return <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-bold">Priority: Medium</span>;
            case 'Low': return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold">Priority: Low</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Appointments & Triage Queue</h1>

            <div className="grid gap-4">
                {APPOINTMENTS.map(app => (
                    <div key={app.id} className="bg-white p-6 rounded-lg shadow-sm border flex items-center justify-between hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-6">
                            <div className="text-lg font-semibold text-slate-700 w-24">{app.time}</div>
                            <div className="w-[1px] h-12 bg-slate-200"></div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">{app.patient}</h3>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-sm text-slate-500">{app.type}</span>
                                    {getPriorityBadge(app.priority)}
                                </div>
                            </div>
                        </div>

                        <Link
                            href={`/doctor/consultation/${app.id}`}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                        >
                            Start Consultation
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
