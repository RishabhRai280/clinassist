"use client";

import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Check, X } from "lucide-react";

// Types for calendar dose data
interface DoseEntry {
  medicationName: string;
  status: "taken" | "missed" | "upcoming" | "pending";
}

interface CalendarProps {
  medications: {
    id: string;
    name: string;
    startDate: string; // "Oct 20, 2024" format
    endDate: string; // "Oct 30, 2024" or "Ongoing"
    status: string;
    dosage: string;
    doseLog?: Record<string, "taken" | "missed" | "pending">; // date key -> status
  }[];
}

// Fallback dose data: generates taken/missed/pending markers for each medication
function generateDoseLog(
  startDate: Date,
  endDate: Date | null,
  today: Date,
): Record<string, "taken" | "missed" | "pending"> {
  const log: Record<string, "taken" | "missed" | "pending"> = {};
  const current = new Date(startDate);
  const end = endDate || today;
  const todayKey = today.toISOString().split("T")[0];

  while (current <= end && current <= today) {
    const key = current.toISOString().split("T")[0];
    if (key === todayKey) {
      log[key] = "pending";
    } else {
      // Past dates: mostly taken in mock data
      const dayNum = current.getDate();
      const rand = ((dayNum * 7 + current.getMonth() * 13) % 10) / 10;
      log[key] = rand > 0.2 ? "taken" : "missed";
    }
    current.setDate(current.getDate() + 1);
  }
  return log;
}

function parseDate(dateStr: string): Date | null {
  if (dateStr === "Ongoing") return null;
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
}

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export default function MedicationTrackerCalendar({
  medications,
}: CalendarProps) {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  // Process medications with dose logs
  const processedMeds = useMemo(() => {
    return medications.map((med) => {
      const start = parseDate(med.startDate);
      const end = parseDate(med.endDate);
      const doseLog =
        med.doseLog || (start ? generateDoseLog(start, end, today) : {});
      return { ...med, parsedStart: start, parsedEnd: end, doseLog };
    });
  }, [medications, today]);

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startOffset = firstDay.getDay(); // 0 = Sun
    const totalDays = lastDay.getDate();

    const days: (Date | null)[] = [];

    // Leading empty cells
    for (let i = 0; i < startOffset; i++) {
      const prevDate = new Date(
        currentYear,
        currentMonth,
        -(startOffset - i - 1),
      );
      days.push(prevDate);
    }

    // Actual month days
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(currentYear, currentMonth, d));
    }

    // Trailing cells to fill the grid
    const remaining = 42 - days.length; // 6 rows x 7 cols
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(currentYear, currentMonth + 1, i));
    }

    return days;
  }, [currentMonth, currentYear]);

  // Build day data
  const getDayData = (
    date: Date,
  ): {
    doses: DoseEntry[];
    isCurrentMonth: boolean;
    isToday: boolean;
    isFuture: boolean;
    startingMeds: string[];
  } => {
    const dateKey = date.toISOString().split("T")[0];
    const isCurrentMonth = date.getMonth() === currentMonth;
    const isToday = isSameDay(date, today);
    const isFuture = date > today && !isToday;

    const doses: DoseEntry[] = [];
    const startingMeds: string[] = [];

    processedMeds.forEach((med) => {
      if (!med.parsedStart) return;

      const medStart = new Date(med.parsedStart);
      medStart.setHours(0, 0, 0, 0);
      const medEnd = med.parsedEnd
        ? new Date(med.parsedEnd)
        : new Date(2099, 11, 31);
      medEnd.setHours(23, 59, 59, 999);

      const dateCheck = new Date(date);
      dateCheck.setHours(12, 0, 0, 0);

      if (dateCheck >= medStart && dateCheck <= medEnd) {
        if (isFuture) {
          doses.push({ medicationName: med.name, status: "upcoming" });
        } else {
          const status = med.doseLog[dateKey] || "pending";
          doses.push({ medicationName: med.name, status });
        }
      }

      // Check if medication starts on this day
      if (isSameDay(medStart, date)) {
        startingMeds.push(med.name.split(" ")[0]); // First word only (e.g., "Amoxicillin")
      }
    });

    return { doses, isCurrentMonth, isToday, isFuture, startingMeds };
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      {/* Header */}
      <h3 className="text-base font-bold text-slate-900 mb-4">
        Medication Tracker Calendar
      </h3>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-slate-700">
          Current {currentYear} <span className="text-slate-400 ml-1">▾</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft size={16} className="text-slate-500" />
          </button>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronRight size={16} className="text-slate-500" />
          </button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 mb-1">
        {dayHeaders.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((date, idx) => {
          if (!date) return <div key={idx} className="p-1" />;

          const { doses, isCurrentMonth, isToday, isFuture, startingMeds } =
            getDayData(date);
          const hasDoses = doses.length > 0;
          const anyMissed = hasDoses && doses.some(d => d.status === "missed");
          const allTaken = hasDoses && doses.every(d => d.status === "taken");
          const anyTaken = hasDoses && doses.some(d => d.status === "taken");

          return (
            <div
              key={idx}
              className={`relative p-1 border border-transparent text-center min-h-[48px] flex flex-col items-center justify-start gap-1
                ${!isCurrentMonth ? "opacity-30" : ""}
                ${isToday ? "bg-emerald-600 rounded-xl text-white shadow-lg shadow-emerald-200" : ""}
                ${hasDoses && !isToday ? "bg-slate-50/50 rounded-xl" : ""}
              `}
            >
              {/* Date number */}
              <span
                className={`text-[10px] font-bold leading-none mt-1
                  ${isToday ? "text-white" : isCurrentMonth ? "text-slate-600" : "text-slate-300"}
                `}
              >
                {date.getDate()}
              </span>

              {/* Status indicator */}
              {hasDoses && (
                <div className="flex flex-col items-center justify-center flex-1 w-full pb-1">
                  {anyMissed ? (
                    <X size={12} className={isToday ? "text-red-200" : "text-red-500"} strokeWidth={3} />
                  ) : allTaken ? (
                    <Check size={12} className={isToday ? "text-green-200" : "text-emerald-500"} strokeWidth={3} />
                  ) : (
                    /* Default state: Dose scheduled but not yet missed or fully taken */
                    <div className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-white/60' : 'bg-slate-300'}`} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-50 p-1.5 rounded-lg">
            <Check size={12} className="text-emerald-600" strokeWidth={3} />
          </div>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Doses Taken
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-red-50 p-1.5 rounded-lg">
            <X size={12} className="text-red-600" strokeWidth={3} />
          </div>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Doses Missed
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-slate-50 p-1.5 rounded-lg flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          </div>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Scheduled
          </span>
        </div>
      </div>
    </div>
  );
}
