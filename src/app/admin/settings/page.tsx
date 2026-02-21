'use client';

import React, { useState } from 'react';

export default function AdminSettings() {
    const [saved, setSaved] = useState(false);
    const [deepgramKey, setDeepgramKey] = useState('sk-dg-xxxxxxxxxxxx');
    const [deepgramUrl, setDeepgramUrl] = useState('https://api.deepgram.com/v1');
    const [aiModel, setAiModel] = useState('OpenAI - GPT-4o');
    const [aiKey, setAiKey] = useState('sk-xxxxxxxxxxxx');
    const [sukiUrl, setSukiUrl] = useState('');

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">Global Settings</h1>

            <div className="bg-white rounded-lg shadow-sm p-6 border">
                <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">System Integrations</h2>

                <div className="space-y-6">
                    {/* Deepgram Settings */}
                    <div className="space-y-4">
                        <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Audio Capture Engine (Deepgram Nova-3 Medical)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">API Key</label>
                                <input type="password" value={deepgramKey} onChange={(e) => setDeepgramKey(e.target.value)} className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">Base URL</label>
                                <input type="url" value={deepgramUrl} onChange={(e) => setDeepgramUrl(e.target.value)} className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50" />
                            </div>
                        </div>
                    </div>

                    {/* AI Settings */}
                    <div className="space-y-4 pt-4 border-t">
                        <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                            Intelligence Brain (GPT-4o / Claude 3.5 Sonnet)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">Active Model</label>
                                <select value={aiModel} onChange={(e) => setAiModel(e.target.value)} className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50">
                                    <option>OpenAI - GPT-4o</option>
                                    <option>Anthropic - Claude 3.5 Sonnet</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">API Key</label>
                                <input type="password" value={aiKey} onChange={(e) => setAiKey(e.target.value)} className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50" />
                            </div>
                        </div>
                    </div>

                    {/* Suki AI Settings */}
                    <div className="space-y-4 pt-4 border-t">
                        <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            Medical Coding Database (Suki AI)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Webhook URL</label>
                                <input type="url" value={sukiUrl} onChange={(e) => setSukiUrl(e.target.value)} placeholder="https://your-domain.com/api/webhooks/suki" className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50" />
                            </div>
                        </div>
                    </div>

                </div>

                {saved && (
                    <div className="mt-4 bg-green-50 border border-green-200 text-green-700 text-sm font-medium px-4 py-3 rounded-lg">
                        Integration settings saved successfully!
                    </div>
                )}

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleSave}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-md transition-colors shadow-sm"
                    >
                        Save Integration Settings
                    </button>
                </div>
            </div>
        </div>
    );
}
