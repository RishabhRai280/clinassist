export default function AdminUsers() {
    const USERS = [
        { id: 'DR-001', name: 'Dr. John Smith', role: 'Doctor', special: 'General Practice', status: 'Active' },
        { id: 'DR-002', name: 'Dr. Sarah Connor', role: 'Doctor', special: 'Neurology', status: 'Pending Approval' },
        { id: 'PT-101', name: 'Alice Walker', role: 'Patient', special: '-', status: 'Active' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm">
                    + Add User
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b">
                            <th className="p-4 text-sm font-semibold text-slate-600">ID</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Name</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Role</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Specialty</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Status</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {USERS.map((u) => (
                            <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50">
                                <td className="p-4 text-sm text-slate-500 font-mono">{u.id}</td>
                                <td className="p-4 text-sm font-medium text-slate-800">{u.name}</td>
                                <td className="p-4 text-sm text-slate-600">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${u.role === 'Doctor' ? 'bg-indigo-100 text-indigo-800' : 'bg-blue-100 text-blue-800'}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-slate-600">{u.special}</td>
                                <td className="p-4">
                                    {u.status === 'Active' ? (
                                        <span className="text-green-600 font-medium text-sm">Active</span>
                                    ) : (
                                        <span className="text-amber-600 font-medium text-sm">Pending</span>
                                    )}
                                </td>
                                <td className="p-4">
                                    {u.status === 'Pending Approval' ? (
                                        <div className="flex gap-2">
                                            <button className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-xs font-medium">Approve</button>
                                            <button className="text-slate-700 bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded text-xs font-medium">Deny</button>
                                        </div>
                                    ) : (
                                        <button className="text-slate-500 hover:text-slate-700 text-sm font-medium">Edit</button>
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
