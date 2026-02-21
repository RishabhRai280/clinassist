export default function PatientDirectory() {
    const PATIENTS = [
        { id: '101', name: 'Alice Walker', age: 45, lastVisit: '2023-10-12', condition: 'Hypertension' },
        { id: '102', name: 'Bob Chen', age: 34, lastVisit: '2023-11-05', condition: 'Asthma' },
        { id: '103', name: 'Clara Oswald', age: 29, lastVisit: '2023-11-20', condition: 'Anxiety' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Patient Directory</h1>
                <div className="flex gap-2">
                    <input type="search" placeholder="Search patients..." className="border border-slate-300 rounded-md px-4 py-2 text-sm shadow-sm w-64" />
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">Filter</button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b">
                            <th className="p-4 text-sm font-semibold text-slate-600">Patient ID</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Name</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Age</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Primary Condition</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Last Visit</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {PATIENTS.map((p) => (
                            <tr key={p.id} className="border-b last:border-0 hover:bg-slate-50">
                                <td className="p-4 text-sm text-slate-500">#{p.id}</td>
                                <td className="p-4 text-sm font-medium text-slate-800">{p.name}</td>
                                <td className="p-4 text-sm text-slate-600">{p.age}</td>
                                <td className="p-4 text-sm text-slate-600">{p.condition}</td>
                                <td className="p-4 text-sm text-slate-600">{p.lastVisit}</td>
                                <td className="p-4">
                                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">View Chart</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
