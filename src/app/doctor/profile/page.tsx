export default function DoctorProfile() {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Doctor Profile & Settings</h1>

            <div className="bg-white rounded-lg shadow-sm p-6 border">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input type="text" defaultValue="Dr. John Smith" className="w-full border-slate-300 rounded-md shadow-sm border p-2 bg-slate-50 text-slate-600" disabled />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Specialty</label>
                        <input type="text" defaultValue="General Practice" className="w-full border-slate-300 rounded-md shadow-sm border p-2 bg-slate-50 text-slate-600" disabled />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 border">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">EMR Integration Credentials</h2>
                <p className="text-sm text-slate-600 mb-4">Configure your connection to existing EMR systems (Epic, Cerner, etc.)</p>

                <form className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">EMR Provider</label>
                        <select className="w-full border-slate-300 rounded-md shadow-sm border p-2">
                            <option>Epic Systems</option>
                            <option>Cerner</option>
                            <option>Athenahealth</option>
                            <option>Custom API</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">API Endpoint URL</label>
                        <input type="url" placeholder="https://api.hospital.org/fhir" className="w-full border-slate-300 rounded-md shadow-sm border p-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Client ID</label>
                        <input type="text" placeholder="Enter Client ID" className="w-full border-slate-300 rounded-md shadow-sm border p-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Client Secret</label>
                        <input type="password" placeholder="••••••••••••••••" className="w-full border-slate-300 rounded-md shadow-sm border p-2" />
                    </div>
                    <button type="button" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
                        Test Connection & Save
                    </button>
                </form>
            </div>
        </div>
    );
}
