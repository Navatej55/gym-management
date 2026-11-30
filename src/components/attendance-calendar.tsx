"use client";

import { useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight, Clock, LogIn, LogOut } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import type { AttendanceLog } from "@/types/database";

interface AttendanceCalendarProps {
  logs: AttendanceLog[];
  title?: string;
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function AttendanceCalendar({ logs, title }: AttendanceCalendarProps) {
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(new Date());

  const { presentDates, logsByDate } = useMemo(() => {
    const map = new Map<string, AttendanceLog[]>();
    const dates: Date[] = [];

    for (const log of logs) {
      const existing = map.get(log.date) ?? [];
      existing.push(log);
      map.set(log.date, existing);
    }

    for (const dateKey of map.keys()) {
      dates.push(new Date(`${dateKey}T00:00:00`));
    }

    return { presentDates: dates, logsByDate: map };
  }, [logs]);

  const isAbsentDate = (day: Date) => {
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    if (day > todayEnd) return false;
    return !logsByDate.has(toDateKey(day));
  };

  const selectedKey = selectedDay ? toDateKey(selectedDay) : "";
  const selectedLogs = selectedKey ? logsByDate.get(selectedKey) ?? [] : [];

  return (
    <div className="space-y-4">
      {title && <h3 className="text-base font-semibold">{title}</h3>}

      <div className="grid gap-6 lg:grid-cols-[auto_1fr] items-start">
        <div className="rounded-xl border border-border bg-background/60 p-4 inline-block">
          <DayPicker
            mode="single"
            selected={selectedDay}
            onSelect={setSelectedDay}
            modifiers={{ present: presentDates, absent: isAbsentDate }}
            modifiersClassNames={{
              present:
                "rounded-lg bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/40 hover:bg-emerald-500/30",
              absent:
                "rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25",
              today: "rounded-lg ring-2 ring-primary ring-offset-1 ring-offset-background",
              selected:
                "!bg-primary !text-primary-foreground font-bold border-primary rounded-lg",
            }}
            classNames={{
              root: "text-sm",
              months: "flex flex-col",
              month: "space-y-3",
              month_caption: "flex items-center justify-between px-1 mb-2",
              caption_label: "text-sm font-semibold text-foreground",
              nav: "flex items-center gap-1",
              button_previous:
                "h-7 w-7 rounded-md border border-border bg-card flex items-center justify-center hover:bg-secondary cursor-pointer",
              button_next:
                "h-7 w-7 rounded-md border border-border bg-card flex items-center justify-center hover:bg-secondary cursor-pointer",
              month_grid: "w-full border-collapse",
              weekdays: "grid grid-cols-7 gap-1 mb-1",
              weekday:
                "text-[11px] font-medium text-muted-foreground text-center w-9 py-1",
              weeks: "space-y-1",
              week: "grid grid-cols-7 gap-1",
              day: "h-9 w-9 text-center p-0 relative",
              day_button:
                "h-9 w-9 rounded-lg flex items-center justify-center text-sm transition-colors hover:bg-secondary cursor-pointer",
              outside: "opacity-30",
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === "left" ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                ),
            }}
          />

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-500/30 border border-emerald-500/60" />
              Present
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-red-500/25 border border-red-500/50" />
              Absent
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded ring-2 ring-primary" />
              Today
            </div>
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="rounded-xl border border-border bg-background/60 p-5 space-y-3 min-h-[220px]">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Selected Date
              </p>
              <p className="text-base font-semibold">
                {selectedDay ? formatDate(selectedKey) : "Pick a date"}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                selectedLogs.length > 0
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {selectedLogs.length > 0 ? "Present" : "No Check-in"}
            </span>
          </div>

          {selectedLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-sm text-muted-foreground">
              <Clock className="h-7 w-7 mb-2 opacity-40" />
              No attendance recorded for this date.
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-border/70 bg-card p-3.5 grid grid-cols-2 gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                      <LogIn className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase text-muted-foreground">
                        In Time
                      </p>
                      <p className="text-sm font-mono font-semibold">
                        {formatTime(log.check_in)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                      <LogOut className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase text-muted-foreground">
                        Out Time
                      </p>
                      <p className="text-sm font-mono font-semibold">
                        {log.check_out ? formatTime(log.check_out) : "Active"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
