"use client";

import React, { useState, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export default function ConsultationRoom({ params }: { params: Promise<{ id: string }> }) {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [soapSaved, setSoapSaved] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [insightsData, setInsightsData] = useState<any>(null);

    // Manual clinical input state
    const [vitals, setVitals] = useState({ bp: '', hr: '', temp: '' });
    const [symptoms, setSymptoms] = useState('');
    const [clinicalNotes, setClinicalNotes] = useState('');

    // Refs for MediaRecorder
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<BlobPart[]>([]);

    // Unwrap params using React.use(). In Next.js 15, params is a Promise.
    const { id } = React.use(params);

    const toggleRecording = async () => {
        if (!isRecording) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];

                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) audioChunksRef.current.push(e.data);
                };

                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    audioChunksRef.current = [];
                    setTranscript('Uploading and transcribing audio...');

                    const formData = new FormData();
                    formData.append('file', audioBlob, 'recording.webm');

                    try {
                        const response = await fetch('http://localhost:8000/transcribe/', {
                            method: 'POST',
                            body: formData,
                        });
                        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
                        const data = await response.json();
                        setTranscript(data.transcript);
                    } catch (error) {
                        console.error('Transcription Error:', error);
                        setTranscript('Error capturing transcript.');
                    }
                };

                mediaRecorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error('Microphone Access Error:', err);
                alert('Please allow microphone access to record.');
            }
        } else {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
            }
            setIsRecording(false);
        }
    };

    const handleExtractInsights = async () => {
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
                setInsightsData(json.data);
            }
        } catch (err) {
            console.error('Failed to extract EMR:', err);
        } finally {
            setIsExtracting(false);
        }
    };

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
                                onClick={toggleRecording}
                                className={`px-4 py-2 rounded-md font-medium text-white transition-colors ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                            >
                                {isRecording ? 'Stop Recording' : 'Start Mic (AWS Transcribe)'}
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-50 border rounded-md p-4 overflow-y-auto whitespace-pre-wrap font-mono text-sm text-slate-700">
                            {transcript || <span className="text-slate-400">Waiting for dictation...</span>}
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleExtractInsights}
                                disabled={isExtracting || !transcript}
                                className={`px-4 py-2 flex items-center gap-2 rounded-md font-medium text-white transition-all shadow-sm ${isExtracting || !transcript ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'}`}
                            >
                                {isExtracting ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Structuring via Gemini...</>
                                ) : (
                                    'Extract Structured EMR'
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Area 2 & 3: Clinical Observations + AI Insights */}
                <div className="col-span-1 flex flex-col gap-6 overflow-y-auto">
                    {/* Manual Clinical Input */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">Clinical Observations</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Vitals</h3>
                                <div className="space-y-2">
                                    {[
                                        { label: 'BP', key: 'bp', placeholder: 'e.g. 120/80 mmHg' },
                                        { label: 'Heart Rate', key: 'hr', placeholder: 'e.g. 72 bpm' },
                                        { label: 'Temp', key: 'temp', placeholder: 'e.g. 98.6 °F' },
                                    ].map(({ label, key, placeholder }) => (
                                        <div key={key} className="flex items-center gap-2">
                                            <label className="text-xs font-bold text-slate-500 w-20 shrink-0">{label}</label>
                                            <input
                                                type="text"
                                                placeholder={placeholder}
                                                value={vitals[key as keyof typeof vitals]}
                                                onChange={(e) => setVitals((v) => ({ ...v, [key]: e.target.value }))}
                                                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Symptoms</h3>
                                <textarea
                                    placeholder="Enter patient symptoms..."
                                    value={symptoms}
                                    onChange={(e) => setSymptoms(e.target.value)}
                                    rows={2}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
                                />
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Clinical Notes</h3>
                                <textarea
                                    placeholder="Additional observations..."
                                    value={clinicalNotes}
                                    onChange={(e) => setClinicalNotes(e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* AI Extraction Panel */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2 flex justify-between items-center">
                            AI Extraction (Gemini)
                            {isExtracting && (
                                <span className="flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                                </span>
                            )}
                        </h2>
                        <div className="space-y-4">
                            {!insightsData ? (
                                <div className="text-slate-400 text-sm text-center py-6">Extract EMR to view AI-parsed insights</div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Symptoms</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {insightsData.symptoms?.length > 0 ? insightsData.symptoms.map((s: any, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-medium shadow-sm">
                                                    {typeof s === 'string' ? s : s.name} {s.severity && `(${s.severity})`}
                                                </span>
                                            )) : <span className="text-slate-400 text-xs">No symptoms found.</span>}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2 mt-2">Diagnosis</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {insightsData.diagnosis?.length > 0 ? insightsData.diagnosis.map((d: any, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full font-medium shadow-sm">
                                                    {d.condition}
                                                </span>
                                            )) : <span className="text-slate-400 text-xs">No diagnosis found.</span>}
                                        </div>
                                    </div>
                                    {insightsData.medications?.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Medications</h3>
                                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                                {insightsData.medications.map((m: any, i: number) => (
                                                    <li key={i}><strong>{m.name}</strong>{m.dosage && ` - ${m.dosage}`} {m.frequency && `(${m.frequency})`}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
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
