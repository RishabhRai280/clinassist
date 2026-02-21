import React from 'react';
import { User, Clock, MapPin, Video, ChevronRight, MoreVertical } from 'lucide-react';
import { UpcomingAppointment } from '@/types/doctor';
import Link from 'next/link';

export const UpcomingVisitCard: React.FC<{ appointment: UpcomingAppointment }> = ({ appointment }) => {
    const priorityColors = {
        High: 'bg-red-100 text-red-700 ring-red-500/20',
        Medium: 'bg-amber-100 text-amber-700 ring-amber-500/20',
        Low: 'bg-green-100 text-green-700 ring-green-500/20'
    };

    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors shrink-0">
                        <User size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{appointment.patientName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ring-1 ${priorityColors[appointment.priority]}`}>
                                {appointment.priority} Priority
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{appointment.type}</span>
                        </div>
                    </div>
                </div>
                <button className="text-slate-300 hover:text-slate-600 p-1">
                    <MoreVertical size={20} />
                </button>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Clock size={14} className="text-slate-400" />
                        {appointment.time}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
                        {appointment.room === 'Telehealth' ? <Video size={14} /> : <MapPin size={14} />}
                        {appointment.room || 'Waiting'}
                    </div>
                </div>

                <Link
                    href={`/doctor/consultation/${appointment.id}`}
                    className="flex items-center gap-1 text-[11px] font-black text-slate-900 uppercase tracking-widest hover:text-blue-600 transition-colors"
                >
                    Review Chart
                    <ChevronRight size={14} />
                </Link>
            </div>
        </div>
    );
};
