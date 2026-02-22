import React from 'react';
import { AlertCircle, Zap, Activity, Thermometer, Droplets, ArrowRight } from 'lucide-react';
import { TriageAlert } from '@/types/doctor';
import Link from 'next/link';

export const TriageAlertPanel: React.FC<{ alerts: TriageAlert[] }> = ({ alerts }) => {
    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="bg-red-100 p-2 rounded-xl animate-pulse">
                        <AlertCircle className="text-red-600 w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-800 tracking-tight">AI Triage Alerts</h2>
                </div>
                <span className="text-[10px] font-black bg-red-600 text-white px-2 py-0.5 rounded-full uppercase tracking-widest">Live</span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                {alerts.map((alert) => (
                    <div key={alert.id} className="p-6 hover:bg-slate-50 transition-colors group cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-slate-900 group-hover:text-red-600 transition-colors">{alert.patientName}</h3>
                                <p className="text-xs font-bold text-red-500 uppercase tracking-widest mt-0.5">{alert.urgency} Attention</p>
                            </div>
                            <div className="text-xs font-medium text-slate-400">Just Now</div>
                        </div>

                        <div className="bg-white border border-slate-100 rounded-xl p-3 mb-4 shadow-sm group-hover:border-red-100 transition-colors">
                            <p className="text-sm text-slate-600 font-medium mb-3 flex items-center gap-2">
                                <Zap size={14} className="text-amber-500" />
                                {alert.symptom}
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                    <Activity size={14} className="text-blue-500 mb-1" />
                                    <span className="text-[10px] font-bold text-slate-800">{alert.vitals.bp}</span>
                                    <span className="text-[8px] text-slate-400 font-black uppercase">BP</span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                    <Thermometer size={14} className="text-amber-500 mb-1" />
                                    <span className="text-[10px] font-bold text-slate-800">{alert.vitals.temp}°F</span>
                                    <span className="text-[8px] text-slate-400 font-black uppercase">Temp</span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                    <Droplets size={14} className="text-purple-500 mb-1" />
                                    <span className="text-[10px] font-bold text-slate-800">{alert.vitals.spO2}</span>
                                    <span className="text-[8px] text-slate-400 font-black uppercase">SpO2</span>
                                </div>
                            </div>
                        </div>

                        <Link
                            href={`/doctor/consultation/${alert.id}`}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                        >
                            Jump to Consultation
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                ))}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100">
                <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest">Processed by ClinAssist Clinical AI</p>
            </div>
        </div>
    );
};
