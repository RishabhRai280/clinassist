'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
    const router = useRouter();
    const [role, setRole] = useState<'doctor' | 'patient'>('doctor');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!name || !email || !password) {
            setError('Please fill in all fields.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);

        // Mock registration — redirect to login with success
        setTimeout(() => {
            setLoading(false);
            alert(`Account created successfully as ${role === 'doctor' ? 'Doctor' : 'Patient'}! Please sign in.`);
            router.push('/login');
        }, 800);
    };

    return (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 min-h-screen my-12">
            <div className="bg-white rounded-xl shadow-lg border p-8 w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h1>
                    <p className="text-slate-500">Join the CAVISTA network</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                <form className="space-y-6" onSubmit={handleSubmit}>
                    {/* Role Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">I am a...</label>
                        <div className="grid grid-cols-2 gap-4">
                            <label
                                className={`border rounded-lg p-3 cursor-pointer text-center transition-all ${role === 'doctor'
                                    ? 'border-blue-600 ring-1 ring-blue-600 bg-blue-50/50'
                                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                                onClick={() => setRole('doctor')}
                            >
                                <input type="radio" name="role" value="doctor" className="sr-only" checked={role === 'doctor'} onChange={() => setRole('doctor')} />
                                <span className={`block font-semibold ${role === 'doctor' ? 'text-blue-800' : 'text-slate-600'}`}>Doctor</span>
                            </label>
                            <label
                                className={`border rounded-lg p-3 cursor-pointer text-center transition-all ${role === 'patient'
                                    ? 'border-blue-600 ring-1 ring-blue-600 bg-blue-50/50'
                                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                                onClick={() => setRole('patient')}
                            >
                                <input type="radio" name="role" value="patient" className="sr-only" checked={role === 'patient'} onChange={() => setRole('patient')} />
                                <span className={`block font-semibold ${role === 'patient' ? 'text-blue-800' : 'text-slate-600'}`}>Patient</span>
                            </label>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <input
                                type="text"
                                placeholder={role === 'doctor' ? 'Dr. John Smith' : 'John Smith'}
                                className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <input
                                type="email"
                                placeholder="you@hospital.org"
                                className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </div>
                </form>

                <div className="text-center text-sm text-slate-600 border-t pt-6">
                    <p>Already have an account? <Link href="/login" className="font-bold text-blue-600 hover:text-blue-800">Sign In</Link></p>
                </div>
            </div>
        </div>
    );
}
