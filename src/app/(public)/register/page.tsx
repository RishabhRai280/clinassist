import Link from 'next/link';

export default function Register() {
    return (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 min-h-screen my-12">
            <div className="bg-white rounded-xl shadow-lg border p-8 w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h1>
                    <p className="text-slate-500">Join the CAVISTA network</p>
                </div>

                <form className="space-y-6">
                    {/* Role Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">I am a...</label>
                        <div className="grid grid-cols-2 gap-4">
                            <label className="border rounded-lg p-3 cursor-pointer text-center hover:bg-blue-50 border-blue-600 ring-1 ring-blue-600 bg-blue-50/50">
                                <input type="radio" name="role" value="doctor" className="sr-only" defaultChecked />
                                <span className="block font-semibold text-blue-800">Doctor</span>
                            </label>
                            <label className="border border-slate-200 rounded-lg p-3 cursor-pointer text-center hover:bg-slate-50 text-slate-600">
                                <input type="radio" name="role" value="patient" className="sr-only" />
                                <span className="block font-semibold">Patient</span>
                            </label>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <input type="text" placeholder="Dr. John Smith" className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <input type="email" placeholder="you@hospital.org" className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input type="password" placeholder="••••••••" className="w-full border-slate-300 rounded-lg shadow-sm border p-3 bg-slate-50 text-slate-800" required />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md">
                            Create Account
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
