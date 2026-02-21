export default function PatientCarePlan() {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Actionable Care Plan</h1>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">Latest: Oct 20, 2023</span>
            </div>

            <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
                <h2 className="text-xl font-bold text-blue-900 mb-2">Meeting Summary</h2>
                <p className="text-blue-800 leading-relaxed text-sm">
                    You came in today feeling a bit under the weather with widespread body aches and a dry cough.
                    Your vitals look great, and your chest sounds clear.
                    I suspect a mild viral infection. The focus right now is on getting plenty of rest and staying hydrated.
                </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Your Prescriptions & Medications</h3>
                    <ul className="space-y-4">
                        <li className="flex gap-4 items-start p-4 bg-slate-50 rounded-lg">
                            <div className="bg-indigo-100 text-indigo-700 p-2 rounded-md mt-1">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            </div>
                            <div>
                                <strong className="block text-slate-800">Acetaminophen (Tylenol) 500mg</strong>
                                <p className="text-sm text-slate-600">Take 1 tablet every 6 hours as needed for body aches or fever.</p>
                            </div>
                        </li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Recovery Plan Steps</h3>
                    <ul className="list-disc list-inside space-y-2 text-slate-700 text-sm pl-2">
                        <li>Drink strictly 8-10 glasses of water per day.</li>
                        <li>Rest completely for the next 24-48 hours.</li>
                        <li>Monitor temperature; if fever exceeds 101°F, contact the office.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
