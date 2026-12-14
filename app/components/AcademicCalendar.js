
"use client";

import { useState } from "react";

export default function AcademicCalendar({
  assignments = [],
  onUpdateAssignment,
}) {
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  function updateSelectedAssignment(updates) {
  if (!selectedAssignment) return;

  onUpdateAssignment(selectedAssignment.id, updates);

  setSelectedAssignment((previous) => ({
    ...previous,
    ...updates,
  }));
}

function toggleChecklistItem(index) {
  const completedItems =
    selectedAssignment.completedChecklist || [];

  const updatedItems = completedItems.includes(index)
    ? completedItems.filter((item) => item !== index)
    : [...completedItems, index];

  updateSelectedAssignment({
    completedChecklist: updatedItems,
  });
}

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function formatDate(date) {
    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  const todayString = formatDate(today);

  function changeMonth(amount) {
    setCurrentDate(new Date(year, month + amount, 1));
    setSelectedDate(null);
  }

  function getAssignments(date) {
    return assignments.filter(
      (assignment) => assignment.deadline === date
    );
  }

  function getColor(assignment) {
    if (assignment.completed) {
      return "bg-slate-600/30 text-slate-400 line-through";
    }

    switch (assignment.difficulty?.toLowerCase()) {
      case "easy":
        return "bg-green-500/20 text-green-300";
      case "hard":
        return "bg-red-500/20 text-red-300";
      default:
        return "bg-yellow-500/20 text-yellow-300";
    }
  }

  function isOverdue(assignment) {
    if (assignment.completed) return false;

    const due = new Date(
      `${assignment.deadline}T${assignment.dueTime || "23:59"}:00`
    );

    return due < new Date();
  }

  function formatTime(time) {
    if (!time) return "11:59 PM (default)";

    const [hours, minutes] = time.split(":");
    const hour = Number(hours);

    return `${hour % 12 || 12}:${minutes} ${
      hour >= 12 ? "PM" : "AM"
    }`;
  }

  const calendarDays = Array.from(
    {
      length: Math.ceil((firstDay + daysInMonth) / 7) * 7,
    },
    (_, index) => {
      const day = index - firstDay + 1;

      return day > 0 && day <= daysInMonth ? day : null;
    }
  );

  return (
    <section className="my-6 rounded-2xl border border-violet-500/20 bg-[#151d30] p-6 text-white shadow-lg">

      <h2 className="mb-2 text-2xl font-bold text-violet-300">
        📅 Academic Calendar
      </h2>

      <p className="mb-6 text-sm text-slate-400">
        View upcoming assignments, deadlines, and course schedules.
      </p>

      {/* Calendar navigation */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <button
          type="button"
          onClick={() => changeMonth(-1)}
          className="rounded-lg bg-[#202a40] px-4 py-2 hover:bg-violet-600"
        >
          ← Previous
        </button>

        <h3 className="text-xl font-bold">
          {monthName}
        </h3>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          className="rounded-lg bg-[#202a40] px-4 py-2 hover:bg-violet-600"
        >
          Next →
        </button>

      </div>

      <button
        type="button"
        onClick={() => {
          setCurrentDate(
            new Date(today.getFullYear(), today.getMonth(), 1)
          );
          setSelectedDate(todayString);
        }}
        className="mb-4 rounded-lg border border-violet-500/30 px-4 py-2 text-sm text-violet-300 hover:bg-violet-500/20"
      >
        Today
      </button>

      {/* Calendar grid */}

      <div className="overflow-x-auto">

        <div className="grid min-w-[700px] grid-cols-7 gap-2">

          {weekdays.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-sm font-semibold text-slate-400"
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (!day) {
              return (
                <div
                  key={`empty-${index}`}
                  className="min-h-[110px] rounded-lg bg-[#111827]/50"
                />
              );
            }

            const date = formatDate(new Date(year, month, day));
            const dailyAssignments = getAssignments(date);

            const isToday = date === todayString;
            const isSelected = date === selectedDate;

            return (
              <button
                type="button"
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`min-h-[110px] min-w-0 rounded-lg border p-2 text-left align-top transition ${
                  isSelected
                    ? "border-violet-400 bg-violet-500/20"
                    : isToday
                    ? "border-violet-500 bg-[#292345]"
                    : "border-slate-700/50 bg-[#202a40]"
                } hover:border-violet-400`}
              >

                <div className="mb-2 flex items-center justify-between">

                  <span className="text-sm font-semibold">
                    {day}
                  </span>

                  {isToday && (
                    <span className="text-[10px] text-violet-300">
                      Today
                    </span>
                  )}

                </div>

                {dailyAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    title={assignment.name}
                    onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDate(date);
                    setSelectedAssignment(assignment);
                    }}
                    className={`mb-1 truncate rounded-md px-2 py-1 text-xs ${getColor(
                      assignment
                    )}`}
                  >
                    {assignment.completed ? "✓ " : ""}
                    {assignment.name}
                  </div>
                ))}

              </button>
            );
          })}

        </div>

      </div>

      {/* Calendar legend */}

      <div className="mt-5 flex flex-wrap gap-4 text-sm">

        <span className="text-green-400">● Easy</span>
        <span className="text-yellow-400">● Medium</span>
        <span className="text-red-400">● Hard</span>
        <span className="text-slate-400">● Completed</span>

      </div>

      {/* Selected day details */}

      {selectedDate && (
        <div className="mt-6 rounded-xl border border-violet-500/20 bg-[#202a40] p-5">

          <h3 className="mb-4 text-lg font-bold text-violet-300">
            Assignments for{" "}
            {new Date(
              `${selectedDate}T00:00:00`
            ).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h3>

          {getAssignments(selectedDate).length === 0 ? (
            <p className="text-slate-400">
              No assignments due on this date.
            </p>
          ) : (
            <div className="space-y-3">

              {getAssignments(selectedDate).map((assignment) => (
                <div
                  key={assignment.id}
                  className="rounded-lg bg-[#151d30] p-4"
                >

                  <h4 className="font-bold text-white">
                    {assignment.name}
                  </h4>

                  <p className="mt-1 text-sm text-slate-400">
                    Course: {assignment.course || "Not specified"}
                  </p>

                  <p className="text-sm text-slate-400">
                    Due Time: {formatTime(assignment.dueTime)}
                  </p>

                  <p className="text-sm text-slate-400">
                    Source: {assignment.source || "Manual Entry"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    <span
                      className={`rounded-md px-3 py-1 text-xs ${getColor(
                        assignment
                      )}`}
                    >
                      {assignment.difficulty}
                    </span>

                    {assignment.completed ? (
                      <span className="rounded-md bg-green-500/20 px-3 py-1 text-xs text-green-300">
                        Completed
                      </span>
                    ) : isOverdue(assignment) ? (
                      <span className="rounded-md bg-red-500/20 px-3 py-1 text-xs text-red-300">
                        Overdue
                      </span>
                    ) : (
                      <span className="rounded-md bg-blue-500/20 px-3 py-1 text-xs text-blue-300">
                        Pending
                      </span>
                    )}

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>
      )}

{selectedAssignment && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedAssignment(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Assignment details"
      className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-violet-500/40 bg-[#151d30] p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* Header */}

      <div className="mb-5 flex items-start justify-between gap-4">

        <div>
          <p className="mb-2 text-sm text-violet-400">
            ASSIGNMENT DETAILS
          </p>

          <h2 className="text-2xl font-bold text-white">
            {selectedAssignment.name}
          </h2>

          <p className="mt-2 text-slate-400">
            {selectedAssignment.course || "Course not specified"}
          </p>
        </div>

        <button
          type="button"
          aria-label="Close assignment details"
          onClick={() => setSelectedAssignment(null)}
          className="rounded-lg bg-[#202a40] px-3 py-2 text-xl text-white hover:bg-red-500/30"
        >
          ✕
        </button>

      </div>

      {/* Assignment information */}

      <div className="mb-5 grid gap-3 sm:grid-cols-2">

        {[
          ["Assigned Date", selectedAssignment.assignedDate || "Not specified"],
          ["Due Date", selectedAssignment.deadline],
          ["Due Time", formatTime(selectedAssignment.dueTime)],
          ["Difficulty", selectedAssignment.difficulty],
          ["AI Permission", selectedAssignment.aiPermission || "Unknown"],
          ["Source", selectedAssignment.source || "Manual Entry"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl bg-[#202a40] p-4"
          >
            <p className="text-xs text-slate-400">
              {label}
            </p>

            <p className="mt-1 font-semibold text-white">
              {value}
            </p>
          </div>
        ))}

      </div>

      {/* Assignment summary */}

      {selectedAssignment.summary && (
        <div className="mb-4 rounded-xl bg-[#202a40] p-4">

          <h3 className="mb-2 font-bold text-violet-300">
            Assignment Summary
          </h3>

          <p className="text-sm leading-relaxed text-slate-300">
            {selectedAssignment.summary}
          </p>

        </div>
      )}

      {/* Requirements and checklist */}

      {[
        ["Required Software", selectedAssignment.requiredSoftware],
        ["Assignment Requirements", selectedAssignment.requirements],
        ["Deliverables", selectedAssignment.deliverables],

      ].map(([title, items]) =>
        Array.isArray(items) && items.length > 0 ? (
          <div
            key={title}
            className="mb-4 rounded-xl bg-[#202a40] p-4"
          >

            <h3 className="mb-3 font-bold text-violet-300">
              {title}
            </h3>

            <ul className="space-y-2 text-sm text-slate-300">

              {items.map((item, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-violet-400">•</span>
                  <span>{String(item)}</span>
                </li>
              ))}

            </ul>

          </div>
        ) : null
      )}

{Array.isArray(selectedAssignment.checklist) &&
  selectedAssignment.checklist.length > 0 && (
    <div className="mb-4 rounded-xl bg-[#202a40] p-4">

      <h3 className="mb-3 font-bold text-violet-300">
        Assignment Checklist
      </h3>

      <div className="mb-2 flex justify-between text-sm text-slate-300">

        <span>
          {(selectedAssignment.completedChecklist || []).length}
          {" of "}
          {selectedAssignment.checklist.length}
          {" tasks completed"}
        </span>

        <span className="font-bold text-violet-300">
          {Math.round(
            ((selectedAssignment.completedChecklist || []).length /
              selectedAssignment.checklist.length) *
              100
          )}%
        </span>

      </div>

      <div className="mb-4 h-2 overflow-hidden rounded-full bg-[#151d30]">

        <div
          className="h-full rounded-full bg-violet-500 transition-all"
          style={{
            width: `${
              ((selectedAssignment.completedChecklist || []).length /
                selectedAssignment.checklist.length) *
              100
            }%`,
          }}
        />

      </div>

      <div className="space-y-3">

        {selectedAssignment.checklist.map((item, index) => {
          const checked = (
            selectedAssignment.completedChecklist || []
          ).includes(index);

          return (
            <label
              key={index}
              className="flex cursor-pointer items-center gap-3 rounded-lg bg-[#151d30] p-3"
            >

              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleChecklistItem(index)}
                className="h-5 w-5 accent-violet-500"
              />

              <span
                className={`text-sm ${
                  checked
                    ? "text-slate-500 line-through"
                    : "text-slate-200"
                }`}
              >
                {String(item)}
              </span>

            </label>
          );
        })}

      </div>

    </div>
  )}

<button
  type="button"
  onClick={() =>
    updateSelectedAssignment({
      completed: !selectedAssignment.completed,
    })
  }
  className={`mb-2 w-full rounded-xl p-3 font-semibold text-white ${
    selectedAssignment.completed
      ? "bg-slate-600 hover:bg-slate-500"
      : "bg-green-600 hover:bg-green-500"
  }`}
>
  {selectedAssignment.completed
    ? "Mark as Incomplete"
    : "✓ Mark Assignment as Completed"}
</button>

      <button
        type="button"
        onClick={() => setSelectedAssignment(null)}
        className="mt-3 w-full rounded-xl bg-violet-600 p-3 font-semibold text-white hover:bg-violet-500"
      >
        Close Assignment
      </button>

    </div>
  </div>
)}

    </section>
  );
}
