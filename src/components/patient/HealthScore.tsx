import React from 'react';

interface HealthScoreProps {
    score: number;
}

export const HealthScore: React.FC<HealthScoreProps> = ({ score }) => {
    // Calculate color based on score
    const getColor = (s: number) => {
        if (s >= 80) return '#10b981'; // Green
        if (s >= 60) return '#f59e0b'; // Amber
        return '#ef4444'; // Red
    };

    const color = getColor(score);
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Overall Health Score</h2>
            <div className="relative flex items-center justify-center">
                <svg className="w-48 h-48 transform -rotate-90">
                    {/* Background Circle */}
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-slate-100"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke={color}
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        style={{ strokeDashoffset: offset }}
                        strokeLinecap="round"
                        fill="transparent"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-slate-900 leading-none">{score}</span>
                    <span className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Optimal</span>
                </div>
            </div>

            <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-slate-600">Daily Goal Reached</span>
                    </div>
                    <span className="text-xs font-bold text-green-600">85%</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        <span className="text-sm font-medium text-slate-600">Activity Level</span>
                    </div>
                    <span className="text-xs font-bold text-blue-600">High</span>
                </div>
            </div>
        </div>
    );
};
