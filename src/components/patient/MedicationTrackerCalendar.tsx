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
      // Today: pending (blank) by default
      log[key] = "pending";
    } else {
      // Past dates: simulate some taken/missed pattern
      const dayNum = current.getDate();
      const rand = ((dayNum * 7 + current.getMonth() * 13) % 10) / 10;
      log[key] = rand > 0.3 ? "taken" : "missed";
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
          const allTaken =
            hasDoses && !isFuture && doses.every((d) => d.status === "taken");
          const anyMissed =
            hasDoses && !isFuture && doses.some((d) => d.status === "missed");
          const allPending =
            hasDoses &&
            !isFuture &&
            doses.every(
              (d) => d.status === "pending" || d.status === "upcoming",
            );
          // Show nothing (blank) if all doses are pending

          return (
            <div
              key={idx}
              className={`relative p-1 border border-transparent text-center min-h-[44px] flex flex-col items-center justify-start gap-0.5
                ${!isCurrentMonth ? "opacity-30" : ""}
                ${isToday ? "bg-emerald-600 rounded-lg text-white" : ""}
              `}
            >
              {/* Date number */}
              <span
                className={`text-xs font-semibold leading-none
                  ${isToday ? "text-white" : isCurrentMonth ? "text-slate-700" : "text-slate-300"}
                `}
              >
                {date.getDate()}
              </span>

              {/* Starting medication names (only on start day, inside Today cell) */}
              {isToday && startingMeds.length > 0 && (
                <div className="flex flex-col gap-0 mt-0.5">
                  {startingMeds.map((name, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-0.5 text-[7px] font-medium text-white/90 leading-tight"
                    >
                      <Check size={7} className="text-green-300 shrink-0" />
                      <span className="truncate max-w-[40px]">{name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Dose status indicator */}
              {hasDoses &&
                !isFuture &&
                !isToday &&
                isCurrentMonth &&
                !allPending && (
                  <div className="mt-0.5">
                    {allTaken ? (
                      <Check
                        size={14}
                        className="text-emerald-500"
                        strokeWidth={3}
                      />
                    ) : anyMissed ? (
                      <X size={14} className="text-red-500" strokeWidth={3} />
                    ) : null}
                  </div>
                )}

              {/* Today cell status indicators */}
              {isToday &&
                hasDoses &&
                !isFuture &&
                startingMeds.length === 0 &&
                !allPending && (
                  <div className="mt-0.5">
                    {allTaken ? (
                      <Check
                        size={14}
                        className="text-green-200"
                        strokeWidth={3}
                      />
                    ) : anyMissed ? (
                      <X size={14} className="text-red-200" strokeWidth={3} />
                    ) : null}
                  </div>
                )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-4 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <Check size={14} className="text-emerald-500" strokeWidth={3} />
          <span className="text-xs text-slate-500 font-medium">
            Doses Taken
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <X size={14} className="text-red-500" strokeWidth={3} />
          <span className="text-xs text-slate-500 font-medium">
            Doses Missed
          </span>
        </div>
      </div>
    </div>
  );
}
