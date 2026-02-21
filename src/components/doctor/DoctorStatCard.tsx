import React from 'react';
import { Users, ClipboardCheck, Clock, Calendar } from 'lucide-react';

interface DoctorStatCardProps {
    label: string;
    value: string | number;
    icon: 'users' | 'consult' | 'pending' | 'time';
    trend?: string;
}

const iconMap = {
    users: <Users className="text-blue-600" size={24} />,
    consult: <ClipboardCheck className="text-green-600" size={24} />,
    pending: <Calendar className="text-amber-600" size={24} />,
    time: <Clock className="text-purple-600" size={24} />
};

const bgMap = {
    users: 'bg-blue-50',
    consult: 'bg-green-50',
    pending: 'bg-amber-50',
    time: 'bg-purple-50'
};

export const DoctorStatCard: React.FC<DoctorStatCardProps> = ({ label, value, icon, trend }) => {
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${bgMap[icon]} group-hover:scale-110 transition-transform`}>
                    {iconMap[icon]}
                </div>
                {trend && (
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                        {trend}
                    </span>
                )}
            </div>
            <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
                <p className="text-3xl font-black text-slate-900 tracking-tight">{value}</p>
            </div>
        </div>
    );
};
