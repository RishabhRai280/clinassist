'use client';

import React, { useState, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export default function ConsultationRoom({ params }: { params: Promise<{ id: string }> }) {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [soapSaved, setSoapSaved] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [insightsData, setInsightsData] = useState<any>(null);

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
                    if (e.data.size > 0) {
                        audioChunksRef.current.push(e.data);
                    }
                };

                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    audioChunksRef.current = [];

                    setTranscript("Uploading and transcribing audio...");

                    const formData = new FormData();
                    formData.append('file', audioBlob, 'recording.webm');

                    try {
                        const response = await fetch('http://localhost:8000/transcribe/', {
                            method: 'POST',
                            body: formData
                        });

                        if (!response.ok) {
                            throw new Error(`HTTP Error: ${response.status}`);
                        }

                        const data = await response.json();
                        setTranscript(data.transcript);
                    } catch (error) {
                        console.error('Transcription Error:', error);
                        setTranscript("Error capturing transcript.");
                    }
                };

                mediaRecorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Microphone Access Error:", err);
                alert("Please allow microphone access to record.");
            }
        } else {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            }
            setIsRecording(false);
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
                                className={`px-4 py-2 rounded-md font-medium text-white transition-colors ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {isRecording ? 'Stop Recording' : 'Start Mic (AWS Transcribe)'}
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
                                        const res = await fetch('http://localhost:8000/transcribe_insights/', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ transcript }),
                                        });
                                        const json = await res.json();
                                        if (json.insights) {
                                            setInsightsData(json.insights);
                                        }
                                    } catch (err) {
                                        console.error('Failed to extract insights:', err);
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
                                    'Extract Insights (Symptoms & Diseases)'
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
                            {!insightsData ? (
                                <div className="text-slate-400 text-sm text-center py-6">Extract insights to view symptoms and diseases</div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Symptoms</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {insightsData.symptoms?.length > 0 ? insightsData.symptoms.map((s: string, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-medium shadow-sm">
                                                    {s}
                                                </span>
                                            )) : <span className="text-slate-400 text-xs">No symptoms found.</span>}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2 mt-4">Diseases</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {insightsData.diseases?.length > 0 ? insightsData.diseases.map((d: string, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full font-medium shadow-sm">
                                                    {d}
                                                </span>
                                            )) : <span className="text-slate-400 text-xs">No diseases found.</span>}
                                        </div>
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
