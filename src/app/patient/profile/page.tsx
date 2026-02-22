"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Bell,
  Eye,
  Save,
  Camera,
} from "lucide-react";
import { usePatientData } from "@/hooks/usePatientData";
import { useAuth } from "@/context/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PatientProfile() {
  const { patient, loading, error } = usePatientData();
  const { user, userProfile } = useAuth();
  const [language, setLanguage] = useState("English");
  const [notifications, setNotifications] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [appointmentReminders, setAppointmentReminders] = useState(true);
  const [labResultAlerts, setLabResultAlerts] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [dataSharing, setDataSharing] = useState(true);
  const [fontSize, setFontSize] = useState("medium");
  const [highContrast, setHighContrast] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O Positive (O+)");

  // Initialize form from Firestore data
  useEffect(() => {
    if (patient) {
      setFullName(patient.name || "");
      setEmail(patient.email || userProfile?.email || "");
      setPhone(patient.phone || userProfile?.phone || "");
      setBloodGroup(patient.bloodGroup || "O Positive (O+)");
    }
  }, [patient, userProfile]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSaveError("");
    try {
      const docRef = doc(db, "users", user.uid);
      await updateDoc(docRef, {
        name: fullName,
        email: email,
        phone: phone,
        bloodGroup: bloodGroup,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setSaveError("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (patient) {
      setFullName(patient.name || "");
      setEmail(patient.email || userProfile?.email || "");
      setPhone(patient.phone || userProfile?.phone || "");
      setBloodGroup(patient.bloodGroup || "O Positive (O+)");
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const LANGUAGES = [
    { name: "English", flag: "🇺🇸" },
    { name: "Spanish", flag: "🇪🇸" },
    { name: "Hindi", flag: "🇮🇳" },
    { name: "Yoruba", flag: "🇳🇬" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-teal-600">
          <div className="w-12 h-12 border-4 border-teal-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 text-center text-slate-500">
        <p>Failed to load profile. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header & Avatar */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full -mr-16 -mt-16 opacity-50" />

          <div className="relative">
            <div
              onClick={handleAvatarClick}
              className="w-32 h-32 rounded-3xl bg-slate-100 flex items-center justify-center border-4 border-white shadow-lg overflow-hidden relative group cursor-pointer"
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User
                  size={64}
                  className="text-slate-300 group-hover:scale-110 transition-transform"
                />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white" />
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <div
              className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-full"
              title="Profile Verified"
            />
          </div>

          <div className="text-center md:text-left space-y-2 flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                {fullName || "Patient"}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 uppercase tracking-wider">
                Patient ID: #8291
              </span>
            </div>
            <p className="text-slate-500 font-medium max-w-md">
              Manage your personal information, language preferences, and
              clinical accessibility settings.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Settings Sidebar */}
          <div className="md:col-span-1 space-y-4">
            {[
              { icon: User, label: "Personal Details" },
              { icon: Globe, label: "Language & Region" },
              { icon: Bell, label: "Notifications" },
              { icon: Shield, label: "Privacy & Security" },
              { icon: Eye, label: "Accessibility" },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm transition-all ${
                  activeTab === idx
                    ? "bg-teal-600 text-white shadow-lg shadow-teal-100 translate-x-1"
                    : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Main Form Area */}
          <div className="md:col-span-2 space-y-8">
            {/* Tab 0: Personal Details */}
            {activeTab === 0 && (
              <>
                {/* Personal Details Form */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-6">
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium text-slate-800"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium text-slate-800"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium text-slate-800"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
                        Blood Group
                      </label>
                      <div className="relative">
                        <Shield
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />
                        <select
                          value={bloodGroup}
                          onChange={(e) => setBloodGroup(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium text-slate-800 appearance-none"
                        >
                          <option>O Positive (O+)</option>
                          <option>A Positive (A+)</option>
                          <option>B Positive (B+)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Tab 1: Language & Region */}
            {activeTab === 1 && (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900">
                    Translation Settings
                  </h2>
                  <Globe className="text-teal-500" />
                </div>
                <p className="text-sm text-slate-500 font-medium mb-6 leading-relaxed">
                  Select your preferred language. AI-generated meeting summaries
                  and care instructions will be automatically translated.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.name}
                      onClick={() => setLanguage(lang.name)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                        language === lang.name
                          ? "bg-teal-50 border-teal-200 ring-2 ring-teal-500/10"
                          : "border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <span className="text-2xl">{lang.flag}</span>
                      <span
                        className={`text-xs font-bold ${language === lang.name ? "text-teal-700" : "text-slate-600"}`}
                      >
                        {lang.name}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-700 mb-2">
                    Region & Timezone
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                        Region
                      </label>
                      <select className="w-full py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none">
                        <option>Asia / India (IST)</option>
                        <option>Americas / US Eastern (EST)</option>
                        <option>Americas / US Pacific (PST)</option>
                        <option>Europe / London (GMT)</option>
                        <option>Africa / Lagos (WAT)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                        Date Format
                      </label>
                      <select className="w-full py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none">
                        <option>DD/MM/YYYY</option>
                        <option>MM/DD/YYYY</option>
                        <option>YYYY-MM-DD</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Notifications */}
            {activeTab === 2 && (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    Notification Preferences
                  </h2>
                  <Bell className="text-teal-500" />
                </div>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  Choose how and when you&apos;d like to be notified about your
                  health updates.
                </p>
                <div className="space-y-5 divide-y divide-slate-100">
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Push Notifications
                      </p>
                      <p className="text-xs text-slate-500">
                        Receive in-app push notifications
                      </p>
                    </div>
                    <button
                      onClick={() => setNotifications(!notifications)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${notifications ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${notifications ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Email Notifications
                      </p>
                      <p className="text-xs text-slate-500">
                        Get updates via email
                      </p>
                    </div>
                    <button
                      onClick={() => setEmailNotifs(!emailNotifs)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${emailNotifs ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${emailNotifs ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        SMS Alerts
                      </p>
                      <p className="text-xs text-slate-500">
                        Receive SMS for urgent updates
                      </p>
                    </div>
                    <button
                      onClick={() => setSmsNotifs(!smsNotifs)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${smsNotifs ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${smsNotifs ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Appointment Reminders
                      </p>
                      <p className="text-xs text-slate-500">
                        Get reminded 24h and 1h before appointments
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setAppointmentReminders(!appointmentReminders)
                      }
                      className={`w-12 h-7 rounded-full transition-colors relative ${appointmentReminders ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${appointmentReminders ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Lab Result Alerts
                      </p>
                      <p className="text-xs text-slate-500">
                        Notify when new lab results are available
                      </p>
                    </div>
                    <button
                      onClick={() => setLabResultAlerts(!labResultAlerts)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${labResultAlerts ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${labResultAlerts ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Privacy & Security */}
            {activeTab === 3 && (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    Privacy & Security
                  </h2>
                  <Shield className="text-teal-500" />
                </div>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  Manage your security settings and data privacy preferences.
                </p>
                <div className="space-y-5 divide-y divide-slate-100">
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Two-Factor Authentication
                      </p>
                      <p className="text-xs text-slate-500">
                        Add an extra layer of security to your account
                      </p>
                    </div>
                    <button
                      onClick={() => setTwoFactor(!twoFactor)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${twoFactor ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${twoFactor ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Data Sharing with Providers
                      </p>
                      <p className="text-xs text-slate-500">
                        Allow your care team to view your health records
                      </p>
                    </div>
                    <button
                      onClick={() => setDataSharing(!dataSharing)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${dataSharing ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${dataSharing ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="pt-4">
                    <p className="text-sm font-bold text-slate-800 mb-1">
                      Change Password
                    </p>
                    <p className="text-xs text-slate-500 mb-3">
                      Update your account password
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="password"
                        placeholder="Current password"
                        className="w-full py-2.5 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                      />
                      <input
                        type="password"
                        placeholder="New password"
                        className="w-full py-2.5 px-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="pt-4">
                    <p className="text-sm font-bold text-slate-800 mb-1">
                      Active Sessions
                    </p>
                    <p className="text-xs text-slate-500 mb-3">
                      Devices where you&apos;re currently logged in
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
                            <MapPin size={14} className="text-teal-600" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">
                              Current Device
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Active now
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Accessibility */}
            {activeTab === 4 && (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    Accessibility Settings
                  </h2>
                  <Eye className="text-teal-500" />
                </div>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  Customize the interface to suit your accessibility needs.
                </p>
                <div className="space-y-6">
                  <div>
                    <p className="text-sm font-bold text-slate-800 mb-3">
                      Font Size
                    </p>
                    <div className="flex gap-3">
                      {(["small", "medium", "large"] as const).map((size) => (
                        <button
                          key={size}
                          onClick={() => setFontSize(size)}
                          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all capitalize ${
                            fontSize === size
                              ? "bg-teal-600 text-white shadow-lg shadow-teal-100"
                              : "bg-slate-50 text-slate-600 border border-slate-100 hover:bg-slate-100"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        High Contrast Mode
                      </p>
                      <p className="text-xs text-slate-500">
                        Increase contrast for better visibility
                      </p>
                    </div>
                    <button
                      onClick={() => setHighContrast(!highContrast)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${highContrast ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${highContrast ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Screen Reader Support
                      </p>
                      <p className="text-xs text-slate-500">
                        Optimize layout for assistive technology
                      </p>
                    </div>
                    <button
                      onClick={() => setScreenReader(!screenReader)}
                      className={`w-12 h-7 rounded-full transition-colors relative ${screenReader ? "bg-teal-600" : "bg-slate-200"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-sm ${screenReader ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <div className="pt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      <span className="font-bold text-slate-700">Tip:</span>{" "}
                      These settings are stored locally and will apply
                      immediately across all pages. For additional accessibility
                      options, contact our support team.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Save Action */}
            {saved && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl text-sm font-bold">
                ✓ Profile changes saved successfully.
              </div>
            )}
            {saveError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm font-bold">
                {saveError}
              </div>
            )}
            <div className="flex gap-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all group disabled:opacity-50"
              >
                <Save
                  size={20}
                  className="group-hover:scale-110 transition-transform"
                />
                {saving ? "Saving..." : "Save Profile Changes"}
              </button>
              <button
                onClick={handleCancel}
                className="px-8 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
