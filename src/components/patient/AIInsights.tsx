import React from 'react';
import { Sparkles, AlertCircle, CheckCircle2, Info, ChevronRight } from 'lucide-react';
import { AIInsight } from '@/types/medical';
import Link from 'next/link';

interface AIInsightsProps {
    insights: AIInsight[];
}

export const AIInsights: React.FC<AIInsightsProps> = ({ insights }) => {
    const iconMap = {
        warning: <AlertCircle className="text-amber-500 w-5 h-5 flex-shrink-0" />,
        success: <CheckCircle2 className="text-green-500 w-5 h-5 flex-shrink-0" />,
        info: <Info className="text-blue-500 w-5 h-5 flex-shrink-0" />
    };

    const bgMap = {
        warning: 'bg-amber-50/50 border-amber-100',
        success: 'bg-green-50/50 border-green-100',
        info: 'bg-blue-50/50 border-blue-100'
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-6">
                <div className="bg-purple-100 p-2 rounded-lg">
                    <Sparkles className="text-purple-600 w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">AI Health Insights</h2>
            </div>

            <div className="space-y-4">
                {insights.map((insight) => (
                    <div
                        key={insight.id}
                        className={`flex gap-4 p-4 rounded-xl border ${bgMap[insight.type]} hover:bg-white hover:shadow-md transition-all cursor-pointer group`}
                    >
                        {iconMap[insight.type]}
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                {insight.title}
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                {insight.description}
                            </p>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:text-blue-500 w-5 h-5 self-center transition-all opacity-0 group-hover:opacity-100" />
                    </div>
                ))}
            </div>

            <Link href="/patient/care-plan" className="w-full mt-6 py-3 px-4 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200 block text-center">
                View All Recommendations
            </Link>
        </div>
    );
};
