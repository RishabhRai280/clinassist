'use client';

import { useState } from 'react';

export default function PatientProfile() {
    const [language, setLanguage] = useState('English');

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>

            <div className="bg-white rounded-lg shadow-sm p-6 border">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-semibold text-slate-800">Language Preferences</h2>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        {['English', 'Spanish', 'Mandarin'].map((lang) => (
                            <button
                                key={lang}
                                onClick={() => setLanguage(lang)}
                                className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${language === lang
                                        ? 'bg-white shadow-sm text-blue-600'
                                        : 'text-slate-600 hover:text-slate-800'
                                    }`}
                            >
                                {lang}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-sm text-slate-600">
                    CAVISTA will automatically translate meeting summaries and care plans into your preferred language.
                </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 border">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">Personal Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input type="text" defaultValue="John Doe" className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                        <input type="date" defaultValue="1980-05-15" className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Number</label>
                        <input type="tel" defaultValue="(555) 123-4567" className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800" />
                    </div>
                </div>
                <button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors">
                    Save Changes
                </button>
            </div>
        </div>
    );
}
