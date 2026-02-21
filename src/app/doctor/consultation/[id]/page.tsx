'use client';

import React, { useState, useEffect } from 'react';

// Mock Data
const MOCK_VITALS = [
    { label: 'Blood Pressure', value: '120/80 mmHg' },
    { label: 'Heart Rate', value: '72 bpm' },
    { label: 'Temperature', value: '98.6 °F' },
];

const MOCK_SYMPTOMS = ['Mild headache', 'Occasional dry cough'];

const MOCK_ICD_CODES = [
    { code: 'R51.9', description: 'Headache, unspecified' },
    { code: 'R05.1', description: 'Acute cough' },
];

const MOCK_TREATMENTS = [
    'Acetaminophen 500mg as needed for headache',
    'Increase fluid intake',
    'Rest for 24-48 hours',
];

export default function ConsultationRoom({ params }: { params: Promise<{ id: string }> }) {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');

    const [soapSaved, setSoapSaved] = useState(false);

    // Unwrap params using React.use(). In Next.js 15, params is a Promise.
    const { id } = React.use(params);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isRecording) {
            const texts = [
                " Patient reports a mild headache starting yesterday.",
                " Also mentioned an occasional dry cough.",
                " Blood pressure is normal at 120 over 80.",
                " Heart rate is 72 beats per minute.",
                " No fever present, temperature is 98.6."
            ];
            let i = 0;
            interval = setInterval(() => {
                if (i < texts.length) {
                    setTranscript((prev) => prev + texts[i]);
                    i++;
                } else {
                    clearInterval(interval);
                    setIsRecording(false);
                }
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                <h1 className="text-xl font-bold text-slate-800">Active Consultation: Room {id}</h1>
                <div className="text-sm font-medium text-slate-500">Patient: John Doe</div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                {/* Area 1: Live Dictation */}
                <div className="col-span-1 lg:col-span-2 flex flex-col gap-4">
                    <div className="bg-white rounded-lg shadow-sm p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></span>
                                Live Dictation
                            </h2>
                            <button
                                onClick={() => setIsRecording(!isRecording)}
                                className={`px-4 py-2 rounded-md font-medium text-white transition-colors ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {isRecording ? 'Stop Recording' : 'Start Mic (Deepgram)'}
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-50 border rounded-md p-4 overflow-y-auto whitespace-pre-wrap font-mono text-sm text-slate-700">
                            {transcript || <span className="text-slate-400">Waiting for dictation...</span>}
                        </div>
                    </div>
                </div>

                {/* Area 2 & 3: AI Insights */}
                <div className="col-span-1 flex flex-col gap-6 overflow-y-auto">
                    {/* Area 2: Extraction Panel */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">AI Extraction (GPT-4o)</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Vitals</h3>
                                <ul className="space-y-2">
                                    {MOCK_VITALS.map((v, i) => (
                                        <li key={i} className="flex justify-between text-sm bg-slate-50 p-2 rounded">
                                            <span className="text-slate-600">{v.label}</span>
                                            <span className="font-semibold text-slate-800">{v.value}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Symptoms</h3>
                                <div className="flex flex-wrap gap-2">
                                    {MOCK_SYMPTOMS.map((s, i) => (
                                        <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-medium">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Area 3: ICD & Treatments */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">Coding & Plan (Suki AI)</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Suggested ICD-10</h3>
                                <div className="space-y-2">
                                    {MOCK_ICD_CODES.map((c, i) => (
                                        <div key={i} className="flex items-start gap-2 bg-indigo-50 p-2 rounded text-sm">
                                            <span className="font-bold text-indigo-700">{c.code}</span>
                                            <span className="text-indigo-900">{c.description}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Treatment Plan</h3>
                                <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                    {MOCK_TREATMENTS.map((t, i) => (
                                        <li key={i}>{t}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <button
                            onClick={() => { setSoapSaved(true); setTimeout(() => setSoapSaved(false), 3000); }}
                            disabled={soapSaved}
                            className={`w-full mt-6 font-medium py-2 rounded-md transition-colors ${soapSaved ? 'bg-green-800 text-green-100 cursor-default' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                        >
                            {soapSaved ? '✓ Saved to SOAP Note' : 'Approve & Save to SOAP'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
