'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, Shield, Users, Stethoscope, ChevronRight, CheckCircle2, Mic, Sparkles, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Image from 'next/image';

export default function CavistaLandingPage() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-500/20 flex flex-col font-sans overflow-x-hidden">
            <Navbar />

            <style jsx global>{`
                @keyframes float {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-10px) rotate(0.5deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }
                @keyframes float-delayed {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-8px) rotate(-0.5deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }
                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }
                .animate-float-delayed {
                    animation: float-delayed 8s ease-in-out infinite;
                }
                @keyframes slideRight {
                    0% { transform: translateX(-30px); opacity: 0; }
                    100% { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-right {
                    animation: slideRight 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes slideUp {
                    0% { transform: translateY(30px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 1; }
                }
                .animate-slide-up {
                    animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>

            <main className="flex-grow pt-24 pb-0">
                {/* Hero Section */}
                <section className="relative pt-12 pb-32 overflow-visible">
                    <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" style={{ backgroundImage: "url('/grid-pattern.svg')", backgroundSize: '40px 40px' }}></div>
                    <div className="absolute -top-[10%] -right-[5%] w-[50vw] h-[50vw] bg-emerald-100 rounded-full blur-[100px] opacity-60"></div>
                    <div className="absolute top-[20%] -left-[10%] w-[40vw] h-[40vw] bg-blue-100 rounded-full blur-[100px] opacity-70"></div>

                    <div className="container relative z-10 mx-auto px-6 max-w-7xl">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div className="animate-slide-right">
                                <div className="inline-flex items-center gap-3 px-5 py-2 bg-white border border-slate-200 rounded-full shadow-sm mb-8">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                                    </span>
                                    <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Professional EMR Platform</span>
                                </div>

                                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1] text-slate-900">
                                    Modern Care with <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-emerald-600">
                                        Intelligent Design
                                    </span>
                                </h1>

                                <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-xl">
                                    ClinAssist streamlines clinical workflows. Focus entirely on the patient while our platform securely handles dictation, extracts vital symptoms, and precisely codes ICD-10 suggestions.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Link href="/register" className="group relative w-full sm:w-auto">
                                        <div className="relative px-8 py-3.5 bg-emerald-600 text-white font-semibold rounded-xl shadow-md hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">
                                            Start Free Trial <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </Link>
                                    <Link href="/login" className="w-full sm:w-auto px-8 py-3.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2">
                                        <Shield className="w-5 h-5 text-slate-400" />
                                        Login to Portal
                                    </Link>
                                </div>
                                <div className="mt-8 flex items-center gap-4 text-sm font-medium text-slate-500">
                                    <div className="flex -space-x-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-500 shadow-sm"><Users size={14} /></div>
                                        <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-500 shadow-sm"><Stethoscope size={14} /></div>
                                        <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-500 shadow-sm"><Activity size={14} /></div>
                                    </div>
                                    <p>Trusted by major healthcare providers</p>
                                </div>
                            </div>

                            {/* Illustrations side */}
                            <div className="relative h-[600px] hidden lg:block animate-slide-up">
                                <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 to-emerald-50 rounded-[2.5rem] transform rotate-2 -z-10 shadow-sm border border-slate-200/50"></div>
                                <img src="/clinic-bg.svg" alt="Clinic Background" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] opacity-30 pointer-events-none" />
                                <img src="/doctor.svg" alt="Doctor" className="absolute top-[5%] left-[5%] w-[90%] drop-shadow-xl animate-float z-20" />

                                {/* Floating Badge 1 */}
                                <div className="absolute -left-6 top-1/4 bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-lg border border-slate-100 animate-float-delayed z-30">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                                            <CheckCircle2 className="text-emerald-600 w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Status</p>
                                            <p className="font-semibold text-slate-800 text-sm">Note Structured</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Badge 2 */}
                                <div className="absolute right-0 bottom-1/4 bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-lg border border-slate-100 animate-float z-30 flex items-center gap-3">
                                    <div className="bg-blue-50 p-2.5 rounded-lg border border-blue-100 relative">
                                        <span className="absolute top-[-2px] right-[-2px] w-2.5 h-2.5 bg-blue-500 border-2 border-white rounded-full"></span>
                                        <Mic className="text-blue-600 w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Active</p>
                                        <p className="font-semibold text-slate-800 text-sm">Dictation In Progress</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div >
                </section >

                {/* Ambient Dictation & Context */}
                <section className="py-24 bg-white relative border-y border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-slate-50/50 transform -skew-x-12 origin-top"></div>
                    <div className="container mx-auto px-6 max-w-7xl relative z-10">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div className="order-2 lg:order-1 relative h-[500px]">
                                <img src="/calling.svg" alt="Doctor Calling" className="absolute top-0 right-10 w-[60%] animate-float drop-shadow-lg z-20" />
                                <img src="/hold.svg" alt="Hold On" className="absolute bottom-10 left-0 w-[55%] animate-float-delayed drop-shadow-xl z-30" />
                            </div>
                            <div className="order-1 lg:order-2">
                                <div className="inline-block px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 font-semibold text-xs rounded-full mb-6 uppercase tracking-wider">HIPAA Compliant</div>
                                <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight mb-6">
                                    Speak naturally. <br />We handle the documentation.
                                </h2>
                                <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                                    ClinAssist safely structures your clinical note by differentiating you from your patient in real-time. Conduct your consultation without staring at a screen.
                                </p>
                                <ul className="space-y-4">
                                    <li className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                                        <div className="bg-blue-100 text-blue-700 p-2.5 rounded-lg shrink-0 mt-0.5"><Mic size={18} /></div>
                                        <div>
                                            <h4 className="text-lg font-semibold text-slate-900 mb-1">Ambient Listening</h4>
                                            <p className="text-slate-600 text-sm">Capture every crucial detail without interrupting your flow. Works reliably in standard clinical environments.</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                                        <div className="bg-emerald-100 text-emerald-700 p-2.5 rounded-lg shrink-0 mt-0.5"><Sparkles size={18} /></div>
                                        <div>
                                            <h4 className="text-lg font-semibold text-slate-900 mb-1">Speaker Separation</h4>
                                            <p className="text-slate-600 text-sm">Automatically attributes statements correctly to either the provider or the patient to maintain clinical accuracy.</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Queue Tracking & Operations */}
                <section className="py-24 bg-slate-50 relative overflow-hidden">
                    <img src="/grid-pattern.svg" alt="Grid" className="absolute inset-0 w-full h-full object-cover opacity-[0.02] pointer-events-none" />
                    <div className="container mx-auto px-6 max-w-7xl relative z-10">
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight mb-4">Streamline Patient Flow</h2>
                            <p className="text-lg text-slate-600">Bring clarity to waiting rooms with real-time queue management, helping patients stay informed and operations running smoothly.</p>
                        </div>

                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div className="relative h-[450px] order-2 lg:order-1">
                                <div className="absolute inset-0 bg-slate-200/50 rounded-[2.5rem] transform rotate-3 -z-10 shadow-inner border border-slate-200"></div>
                                <img src="/waiting.svg" alt="Waiting Area" className="absolute top-0 right-4 w-[60%] animate-float-delayed z-20 drop-shadow-lg" />
                                <img src="/queue-tracking-illustration.svg" alt="Queue Tracking" className="absolute bottom-4 left-0 w-[70%] animate-float z-30 drop-shadow-xl" />
                            </div>
                            <div className="order-1 lg:order-2">
                                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">Predictable Wait Times</h3>
                                <p className="text-slate-600 mb-8 text-lg">
                                    Provide patients with transparent queue status updates right on their mobile devices to drastically reduce front-desk cognitive load.
                                </p>
                                <div className="space-y-3">
                                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                                        <div className="bg-slate-100 p-3 rounded-xl text-slate-700"><Clock size={24} /></div>
                                        <div>
                                            <p className="text-base font-semibold text-slate-900">Live Estimates</p>
                                            <p className="text-slate-500 text-sm mt-0.5">Calculations update dynamically based on consultation throughput.</p>
                                        </div>
                                    </div>
                                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                                        <div className="bg-slate-100 p-3 rounded-xl text-slate-700"><Activity size={24} /></div>
                                        <div>
                                            <p className="text-base font-semibold text-slate-900">Room Assignment</p>
                                            <p className="text-slate-500 text-sm mt-0.5">Automated triage directs patients seamlessly immediately upon readiness.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Smart Dashboard */}
                <section className="py-24 bg-white border-y border-slate-100">
                    <div className="container mx-auto px-6 max-w-7xl">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight mb-6">Unified Administrative View</h2>
                                <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                                    Consolidate operations into a clean, structured ecosystem. Navigate effortlessly between patient vitals, historical records, and charting interfaces.
                                </p>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                        <Activity className="text-blue-700 mb-4 w-8 h-8" />
                                        <h4 className="text-base font-semibold text-slate-900 mb-1">Triage Integration</h4>
                                        <p className="text-slate-500 text-sm">Vitals flow instantly across the organization.</p>
                                    </div>
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                        <Stethoscope className="text-emerald-700 mb-4 w-8 h-8" />
                                        <h4 className="text-base font-semibold text-slate-900 mb-1">ICD-10 Coding</h4>
                                        <p className="text-slate-500 text-sm">Standardized, precise coding suggestions automatically generated.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="relative h-[500px]">
                                <div className="absolute inset-0 bg-slate-100 rounded-[2.5rem] transform -rotate-2 -z-10 border border-slate-200"></div>
                                <img src="/hospital-dashboard-illustration.svg" alt="Dashboard" className="absolute top-[10%] left-[5%] w-[90%] drop-shadow-xl z-20" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Call to Action */}
                <section className="py-24 relative overflow-hidden bg-blue-900">
                    <div className="absolute inset-0 bg-slate-900/50 mix-blend-multiply z-0"></div>
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-emerald-900/40 rounded-full blur-[120px] z-0 pointer-events-none"></div>
                    <img src="/grid-pattern.svg" alt="Grid" className="absolute inset-0 w-full h-full object-cover opacity-10 pointer-events-none z-0" />

                    <div className="container mx-auto px-6 relative z-10 max-w-4xl text-center">
                        <div className="flex justify-center mb-10">
                            <img src="/complete.svg" alt="Complete" className="w-56 h-56 animate-float drop-shadow-2xl" />
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-6">Enhance Your Clinical Practice</h2>
                        <p className="text-lg text-blue-100/90 mb-10">
                            Adopt the secure, efficient workflow system built thoughtfully for modern healthcare providers.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link href="/register" className="px-8 py-3.5 bg-emerald-500 text-emerald-50 font-semibold rounded-xl shadow-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">
                                Get Started <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </section>

            </main >

            <footer className="bg-emerald-950 border-t border-emerald-900 relative z-10 pt-16 pb-8 text-emerald-100">
                <div className="container mx-auto px-6 max-w-7xl">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                        <div className="col-span-1 md:col-span-1">
                            <Link href="/" className="flex items-center gap-3 mb-6">
                                <Image
                                    src="/LOGO.png"
                                    alt="ClinAssist Logo"
                                    width={32}
                                    height={32}
                                    className="rounded-lg object-contain brightness-0 invert"
                                />
                                <span className="text-2xl font-bold tracking-tight text-white">ClinAssist</span>
                            </Link>
                            <p className="text-emerald-300/80 text-sm leading-relaxed mb-6">
                                Next-generation clinical assistant empowering healthcare professionals with voice-first workflows and smart queue management.
                            </p>
                            <div className="flex gap-4">
                                <a href="#" className="text-emerald-600 hover:text-emerald-400 transition-colors">
                                    <span className="sr-only">Twitter</span>
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
                                </a>
                                <a href="#" className="text-emerald-600 hover:text-emerald-400 transition-colors">
                                    <span className="sr-only">LinkedIn</span>
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" /></svg>
                                </a>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-white mb-4 uppercase tracking-wider text-sm">Product</h3>
                            <ul className="space-y-3 text-sm">
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Ambient Dictation</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Queue Management</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">EMR Dashboard</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">ICD-10 Coding</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold text-white mb-4 uppercase tracking-wider text-sm">Company</h3>
                            <ul className="space-y-3 text-sm">
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">About Us</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Careers</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Press</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Contact</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold text-white mb-4 uppercase tracking-wider text-sm">Legal</h3>
                            <ul className="space-y-3 text-sm">
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Privacy Policy</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Terms of Service</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">HIPAA Compliance</Link></li>
                                <li><Link href="#" className="text-emerald-300 hover:text-white transition-colors">Security</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-emerald-900 flex flex-col md:flex-row justify-between items-center gap-4 text-emerald-600 text-sm font-medium">
                        <p suppressHydrationWarning>&copy; {new Date().getFullYear()} ClinAssist Smart Systems. All rights reserved.</p>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            All systems operational
                        </div>
                    </div>
                </div>
            </footer>
        </div >
    );
}
