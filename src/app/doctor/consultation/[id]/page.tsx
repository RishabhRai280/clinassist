'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function ConsultationRoom({ params }: { params: Promise<{ id: string }> }) {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [soapSaved, setSoapSaved] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [emrData, setEmrData] = useState<any>(null);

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
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={async () => {
                                    if (!transcript) return;
                                    setIsExtracting(true);
                                    try {
                                        const res = await fetch('http://localhost:8000/api/v1/extract-emr', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ transcript }),
                                        });
                                        const json = await res.json();
                                        if (json.success && json.data) {
                                            setEmrData(json.data);
                                        }
                                    } catch (err) {
                                        console.error('Failed to extract EMR:', err);
                                    } finally {
                                        setIsExtracting(false);
                                    }
                                }}
                                disabled={isExtracting || !transcript}
                                className={`px-4 py-2 flex items-center gap-2 rounded-md font-medium text-white transition-all shadow-sm ${isExtracting || !transcript ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'
                                    }`}
                            >
                                {isExtracting ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Structuring via Gemini API...</>
                                ) : (
                                    'Extract Structured EMR'
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Area 2 & 3: AI Insights */}
                <div className="col-span-1 flex flex-col gap-6 overflow-y-auto">
                    {/* Area 2: Extraction Panel */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2 flex justify-between items-center">
                            AI Extraction (Gemini)
                            {isExtracting && <span className="flex h-3 w-3"><span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span></span>}
                        </h2>
                        <div className="space-y-4">
                            {!emrData ? (
                                <div className="text-slate-400 text-sm text-center py-6">Extract EMR to view insights</div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Vitals</h3>
                                        <ul className="space-y-2">
                                            {emrData.vitals && Object.entries(emrData.vitals).map(([key, vital]: [string, any]) => {
                                                if (!vital || !vital.value) return null;
                                                return (
                                                    <li key={key} className="flex justify-between text-sm bg-slate-50 p-2 rounded">
                                                        <span className="text-slate-600 capitalize">{key.replace('_', ' ')}</span>
                                                        <span className="font-semibold text-slate-800">{vital.value} {vital.unit}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Symptoms</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {emrData.symptoms?.map((s: any, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-medium shadow-sm">
                                                    {s.name} {s.severity && `(${s.severity})`}
                                                </span>
                                            ))}
                                            {emrData.negative_symptoms?.map((s: string, i: number) => (
                                                <span key={`neg-${i}`} className="px-2 py-1 bg-red-50 text-red-600 text-xs rounded-full font-medium line-through">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Area 3: ICD & Treatments */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">Diagnosis & Plan</h2>
                        <div className="space-y-4">
                            {!emrData ? (
                                <div className="text-slate-400 text-sm py-4 text-center">Awaiting structured data...</div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Prescribed Diagnosis</h3>
                                        <div className="space-y-2">
                                            {emrData.diagnosis?.length > 0 ? emrData.diagnosis.map((c: any, i: number) => (
                                                <div key={i} className="flex flex-col gap-1 bg-indigo-50 p-2 rounded text-sm">
                                                    <span className="font-bold text-indigo-700">{c.condition}</span>
                                                    <span className="text-indigo-900 text-xs">Status: {c.status}</span>
                                                </div>
                                            )) : <div className="text-slate-400 text-xs">None explicitly detected.</div>}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Medications</h3>
                                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                            {emrData.medications?.length > 0 ? emrData.medications.map((t: any, i: number) => (
                                                <li key={i}>
                                                    <strong className="text-slate-900">{t.name}</strong>
                                                    {t.dosage && ` - ${t.dosage}`} {t.frequency && `(${t.frequency})`}
                                                </li>
                                            )) : <span className="text-slate-400 text-xs">No medications extracted.</span>}
                                        </ul>
                                    </div>
                                </>
                            )}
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
