'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, Shield, Users, Stethoscope, ChevronRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function CavistaLandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 flex flex-col">
            <Navbar />

            <main className="flex-grow">
                {/* Hero Section */}
                <section className="relative pt-20 pb-32 overflow-hidden">
                    {/* Background decorations matching the new theme */}
                    <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] z-0"></div>
                    <div className="absolute -top-[20%] -right-[10%] w-[70vw] h-[70vw] bg-primary/10 rounded-full blur-3xl opacity-40 animate-pulse"></div>
                    <div className="absolute -bottom-[20%] -left-[10%] w-[60vw] h-[60vw] bg-chart-2/10 rounded-full blur-3xl opacity-40 animate-pulse delay-1000"></div>

                    <div className="container relative z-10 mx-auto px-6 text-center">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-card/80 border border-border rounded-full shadow-sm backdrop-blur-md animate-fade-in-up mb-8">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                            </span>
                            <span className="text-sm font-medium text-foreground">Next-Gen Clinical Assistant</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                            Elevate Care with <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-600">
                                Voice-First AI
                            </span>
                        </h1>

                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-fade-in-up leading-relaxed" style={{ animationDelay: '0.2s' }}>
                            CAVISTA is the ultimate smart EMR and diagnostic assistant. Seamlessly dictated notes, automatic symptom extraction, and intelligent ICD-10 suggestions, allowing doctors to focus on the patient.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                            <Link href="/register" className="relative group w-full sm:w-auto">
                                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-chart-2 rounded-lg blur opacity-40 group-hover:opacity-100 transition duration-1000"></div>
                                <div className="relative px-8 py-4 bg-primary text-primary-foreground font-bold rounded-lg shadow-xl hover:-translate-y-1 transition-transform flex items-center justify-center gap-2 border border-primary/20">
                                    Start Free Trial <ChevronRight className="w-5 h-5" />
                                </div>
                            </Link>
                            <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-card border border-border text-foreground font-bold rounded-lg shadow-sm hover:bg-muted transition-colors flex items-center justify-center">
                                Login to Portal
                            </Link>
                        </div>
                    </div >
                </section >

                {/* Features Section showing off the UI system */}
                < section className="py-24 bg-card border-y border-border relative overflow-hidden" >
                    <div className="absolute inset-0 bg-muted/30 dark:bg-muted/5 z-0"></div>
                    <div className="container mx-auto px-6 relative z-10">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">
                                Designed for Healthcare Professionals
                            </h2>
                            <p className="text-lg text-muted-foreground">Everything you need to streamline clinical workflows.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { title: "Ambient Dictation", desc: "Turn natural patient conversations into structured SOAP notes instantly using Deepgram mapping.", icon: Activity, color: "text-blue-500" },
                                { title: "Clinical Intelligence", desc: "Automated extraction of vitals, symptoms, and intelligent Suki AI treatment recommendations.", icon: Stethoscope, color: "text-green-500" },
                                { title: "Patient Empowerment", desc: "Give patients crystal clear, jargon-free care plans and access to their integrated health data.", icon: Users, color: "text-purple-500" }
                            ].map((feature, idx) => (
                                <div key={idx} className="bg-background rounded-3xl p-8 border border-border hover:border-primary/50 transition-all hover:shadow-xl hover:-translate-y-2 group flex flex-col items-center text-center">
                                    <div className={`w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${feature.color} bg-opacity-10`}>
                                        <feature.icon className={`w-8 h-8 ${feature.color}`} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                    <p className="text-muted-foreground">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section >

                {/* Role Portals section using the glassmorphism aesthetic */}
                < section className="py-24 relative overflow-hidden bg-background" >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] z-0"></div>

                    <div className="container mx-auto px-6 relative z-10">
                        <div className="flex flex-col lg:flex-row items-center gap-16">
                            <div className="lg:w-1/2">
                                <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6">
                                    Unified Access.<br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">Customized Workflows.</span>
                                </h2>
                                <p className="text-lg text-muted-foreground mb-8">Whether you are a Doctor diagnosing a patient, an Admin managing hospital policies, or a Patient reviewing lab results, CAVISTA uniquely adapts its intuitive interface to your specific needs.</p>

                                <ul className="space-y-4">
                                    {['Role-based secure layouts & dashboards.', 'AI assisted tools strictly tailored to capability.', 'Centralized audit logging for hospital security.'].map((text, i) => (
                                        <li key={i} className="flex items-center gap-3 text-foreground font-medium">
                                            <CheckCircle2 className="w-5 h-5 text-primary" /> {text}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="lg:w-1/2 w-full">
                                {/* Interactive Mockup representing the clean UI format */}
                                <div className="bg-card/95 backdrop-blur-xl border border-border rounded-3xl p-6 shadow-2xl relative">
                                    <div className="flex gap-2 mb-6 border-b border-border pb-4">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="h-8 w-1/3 bg-muted rounded-md animate-pulse"></div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="h-24 bg-muted/50 rounded-xl border border-border"></div>
                                            <div className="h-24 bg-muted/50 rounded-xl border border-border"></div>
                                        </div>
                                        <div className="h-32 bg-primary/5 rounded-xl border border-primary/20 flex items-center justify-center">
                                            <p className="text-sm text-primary font-medium tracking-wide">Interactive AI Extraction Panel Active</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section >
            </main >

            <footer className="bg-card py-12 border-t border-border mt-auto">
                <div className="container mx-auto px-6 text-center text-muted-foreground">
                    <p>&copy; {new Date().getFullYear()} CAVISTA Smart Systems. All rights reserved.</p>
                </div>
            </footer>
        </div >
    );
}
