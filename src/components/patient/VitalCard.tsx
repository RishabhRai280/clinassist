import React from 'react';
import { Activity, Heart, Thermometer, Wind, Droplet, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Vital } from '@/types/medical';

const iconMap: Record<string, any> = {
    Activity,
    Heart,
    Thermometer,
    Wind,
    Droplet
};

export const VitalCard: React.FC<{ vital: Vital }> = ({ vital }) => {
    const Icon = iconMap[vital.icon] || Activity;

    const statusColors = {
        normal: 'text-green-600 bg-green-50 border-green-100',
        caution: 'text-amber-600 bg-amber-50 border-amber-100',
        critical: 'text-red-600 bg-red-50 border-red-100'
    };

    const TrendIcon = vital.trend === 'up' ? TrendingUp : vital.trend === 'down' ? TrendingDown : Minus;

    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity`}>
                <Icon size={96} />
            </div>

            <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl ${statusColors[vital.status]} border`}>
                    <Icon size={20} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${vital.trend === 'stable' ? 'text-slate-400' : vital.trend === 'up' ? 'text-amber-500' : 'text-blue-500'}`}>
                    <TrendIcon size={14} />
                    {vital.trend.toUpperCase()}
                </div>
            </div>

            <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{vital.name}</p>
                <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {vital.value}
                    </span>
                    <span className="text-sm font-medium text-slate-400">{vital.unit}</span>
                </div>
            </div>
        </div>
    );
};
