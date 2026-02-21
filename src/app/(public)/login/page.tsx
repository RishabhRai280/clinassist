import Link from 'next/link';

export default function Login() {
    return (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 min-h-screen">
            <div className="bg-white rounded-xl shadow-lg border p-8 w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h1>
                    <p className="text-slate-500">Sign in to your CAVISTA account</p>
                </div>

                <form className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <input type="email" placeholder="you@hospital.org" className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800" required />
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-medium text-slate-700">Password</label>
                                <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-800">Forgot Password?</a>
                            </div>
                            <input type="password" placeholder="••••••••" className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800" required />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md">
                            Sign In
                        </button>
                    </div>
                </form>

                <div className="text-center text-sm text-slate-600 border-t pt-6">
                    <p>Don&apos;t have an account? <Link href="/register" className="font-bold text-blue-600 hover:text-blue-800">Register</Link></p>
                </div>

                {/* Temporary Navigation Links for the Prototype */}
                <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="text-xs font-bold text-yellow-800 uppercase tracking-wider mb-2">Prototype Navigation</h3>
                    <div className="flex justify-center gap-3 text-sm">
                        <Link href="/doctor/consultation/101" className="text-blue-700 hover:underline">Doctor View</Link>
                        <span className="text-yellow-400">|</span>
                        <Link href="/patient/records" className="text-blue-700 hover:underline">Patient View</Link>
                        <span className="text-yellow-400">|</span>
                        <Link href="/admin/users" className="text-blue-700 hover:underline">Admin View</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
