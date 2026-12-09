
"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [assignments, setAssignments] = useState([]);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [task, setTask] = useState("");
  const [deadline, setDeadline] = useState("");
  const [hours, setHours] = useState(2);
  const [difficulty, setDifficulty] = useState("Medium");
  const [chatMessage, setChatMessage] = useState("");
const [chatReply, setChatReply] = useState("");
const [chatLoading, setChatLoading] = useState(false);
const [chatError, setChatError] = useState("");
const [agentLoading, setAgentLoading] = useState(false);
const [agentError, setAgentError] = useState("");
const [agentPlan, setAgentPlan] = useState(null);
const [agentActivity, setAgentActivity] = useState([]);
const [agentRevisions, setAgentRevisions] = useState(0);
const [agentDataLoaded, setAgentDataLoaded] = useState(false);
useEffect(() => {
  try {
    const savedAgentData = localStorage.getItem("studyAgentResults");

    if (savedAgentData) {
      const data = JSON.parse(savedAgentData);

      setAgentPlan(data.plan || null);
      setAgentActivity(data.activity || []);
      setAgentRevisions(data.revisions || 0);
    }
  } catch (error) {
    console.error("Unable to load saved agent results.", error);
  } finally {
    setAgentDataLoaded(true);
  }
}, []);
  
const [loaded, setLoaded] = useState(false);

useEffect(() => {
  try {
    const saved = localStorage.getItem("studyAssignments");

    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setAssignments(parsed);
      }
    }
  } catch (error) {
    console.error("Could not load assignments:", error);
  }

  setLoaded(true);
}, []);
useEffect(() => {
  if (!agentDataLoaded || agentLoading) return;

  if (!agentPlan && agentActivity.length === 0) return;

  try {
    localStorage.setItem(
      "studyAgentResults",
      JSON.stringify({
        plan: agentPlan,
        activity: agentActivity,
        revisions: agentRevisions,
      })
    );
  } catch (error) {
    console.error("Unable to save agent results.", error);
  }
}, [
  agentPlan,
  agentActivity,
  agentRevisions,
  agentDataLoaded,
  agentLoading,
]);

useEffect(() => {
  if (loaded) {
    localStorage.setItem(
      "studyAssignments",
      JSON.stringify(assignments)
    );
  }
}, [assignments, loaded]);

  
async function askGemini(e) {
  e.preventDefault();

  if (!chatMessage.trim() || chatLoading) return;

  setChatLoading(true);
  setChatError("");
  setChatReply("");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: chatMessage,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    setChatReply(data.reply || "No response received.");
  } catch (error) {
    setChatError(error.message || "Unable to contact Gemini.");
  } finally {
    setChatLoading(false);
  }
}

  function addAssignment(e) {
    e.preventDefault();

    if (!task.trim() || !deadline) return;

    
const newAssignment = {
  id: crypto.randomUUID(),
  name: task.trim(),
  deadline,
  difficulty,
  completed: false,
};

    setAssignments([...assignments, newAssignment]);
    setTask("");
    setDeadline("");
  }
  async function generateAgentPlan() {
  setAgentLoading(true);
  setAgentError("");
  setAgentPlan(null);
  setAgentActivity([]);
  setAgentRevisions(0);

  try {
    const response = await fetch("/api/agents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assignments,
        hours,
      }),
    });

    const data = await response.json();

    setAgentActivity(data.activity || []);
    setAgentRevisions(data.revisions || 0);

    if (!response.ok || !data.success) {
      setAgentError(
        data.details?.join(" ") ||
        data.error ||
        data.message ||
        "Unable to generate a study plan."
      );
      return;
    }

    setAgentPlan(data.finalPlan);

  } catch (error) {
    setAgentError(
      "Unable to connect to the multi-agent backend."
    );
  } finally {
    setAgentLoading(false);
  }
}
  function toggleComplete(id) {
    setAssignments(assignments.map((item) =>
      item.id === id
        ? { ...item, completed: !item.completed }
        : item
    ));
  }
function deleteAssignment(id) {
  if (window.confirm("Are you sure you want to delete this assignment?")) {
    setAssignments((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }
}

function clearCompletedAssignments() {
  if (window.confirm("Are you sure you want to delete all completed assignments?")) {
    setAssignments((prev) =>
      prev.filter((item) => !item.completed)
    );
  }
}

function resetDashboard() {
  if (agentLoading || chatLoading) return;

  if (!window.confirm(
    "Reset the entire dashboard? All assignments and AI results will be permanently deleted."
  )) return;

  localStorage.removeItem("studyAssignments");
  localStorage.removeItem("studyAgentResults");

  window.location.reload();
}
function getStudyPlan() {
  const pending = assignments
    .filter((item) => !item.completed)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  if (pending.length === 0) {
    return ["Add an assignment to generate a study plan."];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tasks = pending.map((item) => {
    const due = new Date(item.deadline + "T00:00:00");
    const daysLeft = Math.round((due - today) / 86400000);

    let priority = "Low";
    let weight = 1;

    if (daysLeft < 0) {
      priority = "Overdue";
      weight = 5;
    } else if (daysLeft <= 2) {
      priority = "High";
      weight = 3;
    } else if (daysLeft <= 5) {
      priority = "Medium";
      weight = 2;
    }
    
const difficultyWeight = {
  Easy: 1,
  Medium: 1.5,
  Hard: 2,
};

weight = weight * (difficultyWeight[item.difficulty] || 1.5);


    return { ...item, daysLeft, priority, weight };
  });

  const totalWeight = tasks.reduce(
    (sum, item) => sum + item.weight, 0
  );

  return tasks.map((item, index) => {
    const studyTime =
      Math.round((hours * item.weight / totalWeight) * 10) / 10;
      
const difficultyLevel = item.difficulty || "Medium";

const explanation =
  `The agent assigned ${item.priority.toLowerCase()} ` +
  `deadline priority because this assignment is ` +
  `${item.daysLeft < 0 ? "overdue" : "due in " + item.daysLeft + " day(s)"}. ` +
  `Its ${difficultyLevel.toLowerCase()} difficulty also ` +
  `affects the recommended study time.`;


    const deadlineText = item.daysLeft < 0
      ? `${Math.abs(item.daysLeft)} day(s) overdue`
      : item.daysLeft === 0
        ? "Due today"
        : `Due in ${item.daysLeft} day(s)`;

    
    return `${index + 1}. ${item.name}
    Priority: ${item.priority}
    Difficulty: ${difficultyLevel}
    Recommended study time: ${studyTime} hour(s)
    Deadline: ${deadlineText}
    Agent Explanation: ${explanation}`;

     });
    }

    
  const completedCount = assignments.filter(item => item.completed).length;
  const pendingCount = assignments.length - completedCount;
  const progress = assignments.length ? Math.round(completedCount / assignments.length * 100) : 0;

  return (
   <main
  className="min-h-screen text-slate-100 px-4 py-8 md:px-10 md:py-12 pb-64"
  style={{
    backgroundImage:
      "linear-gradient(rgba(11,16,32,0.65), rgba(11,16,32,0.85)), url('/ai-processor.svg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    backgroundColor: "#0b1020",
    fontFamily: "var(--font-geist-sans), Segoe UI, sans-serif",
  }}
>
      <div className="mx-auto max-w-7xl">
        <header
  className="mb-8 rounded-3xl border border-violet-400/40 p-7 md:p-10 shadow-xl"
  style={{
    backgroundImage:
      "linear-gradient(90deg, #201338 0%, rgba(32,19,56,0.95) 35%, rgba(20,15,40,0.05) 100%), url('/ai-processor.svg')",
    backgroundSize: "cover",
    backgroundPosition: "right center",
    backgroundRepeat: "no-repeat",
    boxShadow: "0 0 30px rgba(139,92,246,0.25)",
  }}
>
          <p className="mb-4 text-xs font-semibold tracking-widest text-violet-300 uppercase">Study workspace · Powered by Google Gemini</p>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">AI Study Planner Agent</h1>
          <p className="mt-4 max-w-2xl text-slate-300">Organize your assignments, focus on what matters, and build a personalized study schedule with four collaborating AI agents.</p>
          <nav className="mt-6 flex flex-wrap gap-3 text-sm" aria-label="Dashboard sections">
            <a href="#assignments" className="rounded-full bg-white/10 px-4 py-2 text-white">Assignments</a>
            <a href="#planner" className="rounded-full bg-violet-600 px-4 py-2 text-white">AI Planner</a>
            <a href="#assistant" className="rounded-full bg-white/10 px-4 py-2 text-white">Study Assistant</a>
            <button
  type="button"
  onClick={resetDashboard}
  disabled={agentLoading || chatLoading}
  className="rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-red-400 hover:bg-red-500/20 disabled:opacity-40"
>
  Reset Dashboard
</button>
          </nav>
        </header>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[["Total assignments", assignments.length], ["Pending", pendingCount], ["Completed", completedCount], ["AI agents", 4]].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-violet-400/20 bg-[#182136] p-5 shadow-lg">
              <p className="text-sm text-slate-300">{label}</p>
              <p className="mt-2 text-3xl font-bold text-violet-300">{value}</p>
            </div>
          ))}
        </div>
        <div className="mb-8 rounded-2xl border border-violet-400/20 bg-[#182136] p-5">
          <div className="flex justify-between mb-3 text-sm"><span>Assignment progress</span><span className="text-violet-300">{progress}%</span></div>
          <div className="h-2 rounded-full bg-slate-700 overflow-hidden" role="progressbar" aria-label="Assignment progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" style={{width: `${progress}%`}} /></div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] mb-8">
          <AgentTeam />
          <PriorityOverview assignments={assignments} />
        </div>
        <PomodoroTimer />
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 items-start">
          <div className="min-w-0" id="assignments">
        <section className="rounded-2xl border border-violet-400/20 bg-[#151d30] p-6 shadow-lg mb-8">
          <h2 className="text-2xl font-semibold mb-5">
            Add Assignment
          </h2>

          <form onSubmit={addAssignment} className="space-y-4">
            <input
              className="w-full rounded-lg bg-[#202a40] p-3"
              placeholder="Assignment name"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              required
            />
              
            <div>
            <label className="mb-2 block text-sm text-slate-300">
            Assignment Difficulty
          </label>

           <select
           value={difficulty}
           onChange={(e) => setDifficulty(e.target.value)}
           className="w-full rounded-lg bg-[#202a40] p-3 text-white"
            >
           <option value="Easy">Easy</option>
           <option value="Medium">Medium</option>
           <option value="Hard">Hard</option>
           </select>
            </div>

            <input
              type="date"
              className="w-full rounded-lg bg-[#202a40] p-3"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />

            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-bold text-white"
            >
              Add Assignment
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-violet-400/20 bg-[#151d30] p-6 shadow-lg mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
  <h2 className="text-2xl font-semibold">
    My Assignments
  </h2>

  <button
    type="button"
    onClick={() => setHideCompleted(!hideCompleted)}
    className="rounded-lg border border-violet-400/40 bg-violet-500/10 px-3 py-2 text-sm font-semibold text-violet-300 hover:bg-violet-500/20"
  >
   {hideCompleted ? "Show Completed" : "Hide Completed"}
</button>

<button
  type="button"
  onClick={clearCompletedAssignments}
  disabled={completedCount === 0}
  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
>
  Clear Completed
</button>
</div>

          {assignments.length === 0 ? (
            <p className="text-slate-400">No assignments yet.</p>
          ) : (
            <div className="space-y-3">
              {assignments
  .filter((item) => !hideCompleted || !item.completed)
  .map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg bg-[#202a40] p-4"
style={{
  borderLeft: `5px solid ${getPriority(item).color}`
}}
                >
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-violet-500"
                    checked={item.completed}
                    onChange={() => toggleComplete(item.id)}
                  />
                 <div>
  <p className={item.completed ? "line-through" : ""}>
    {item.name}
  </p>

  <p className="text-sm text-slate-400">
    Due: {item.deadline}
  </p>

  <p
    className="text-sm font-semibold mt-1"
    style={{ color: getPriority(item).color }}
  >
       {getPriority(item).label}
  </p>
</div>

<button
  type="button"
  onClick={() => deleteAssignment(item.id)}
  className="ml-auto rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
>
  Delete
</button>

                </div>
              ))}
            </div>
          )}
        </section>

          </div>
          <div className="min-w-0">
        <section id="planner" className="rounded-2xl border border-violet-400/20 bg-[#151d30] p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">
            Agent Study Recommendations
          </h2>

          <label className="block mb-2">
            Available study hours today
          </label>

          <input
            type="number"
            min="1"
            max="24"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="rounded-lg bg-[#202a40] p-3 mb-5"
          />
          <div className="mb-5">
  <button
    type="button"
    onClick={generateAgentPlan}
    disabled={agentLoading}
    className="w-full rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110
    disabled:opacity-50 text-white font-semibold p-3"
  >
    {agentLoading
      ? "AI Agents Working..."
      : "Generate AI Study Plan"}
  </button>

  {agentLoading && (
    <p className="text-sm text-violet-300 mt-3">
      Your AI agents are analyzing, planning,
      reviewing, and preparing your study schedule.
    </p>
  )}
  {agentActivity.length > 0 && (
  <div className="rounded-xl bg-[#202a40] border border-violet-500 p-5 mb-5">

    <h3 className="text-xl font-bold text-indigo-300 mb-3">
      Agent Activity Dashboard
    </h3>

    <p className="text-slate-300 mb-2">
      Total Agent Actions: {agentActivity.length}
    </p>

    <p className="text-slate-300 mb-4">
      Revisions Completed: {agentRevisions}
    </p>

    {agentActivity.map((entry, index) => (
      <div
        key={index}
        className="rounded-lg bg-[#151d30] border-l-4 border-violet-500 p-4 mb-3"
      >
        <h4 className="font-bold text-violet-300">
          {index + 1}. {entry.agent}
        </h4>

        <p className="text-green-400 text-sm mt-1">
          {entry.action}
        </p>

        <p className="text-xs text-slate-400 mt-1">
          {new Date(entry.timestamp).toLocaleTimeString()}
        </p>
        {entry.output?.toolExecution && (
  <div className="mt-3 rounded-lg bg-[#202a40] border border-violet-500/50 p-3">

    <h5 className="font-bold text-violet-300 mb-2">
      🔧 Tool Execution
    </h5>

    <p className="text-sm text-slate-300 mb-2">
      {entry.output.toolExecution.toolName}
    </p>

    <p className={
      entry.output.toolExecution.status === "Passed"
        ? "text-green-400 font-semibold"
        : "text-red-400 font-semibold"
    }>
      Status: {entry.output.toolExecution.status}
    </p>

    <div className="text-sm text-slate-300 mt-2 space-y-1">

      <p>
        Available Time: {entry.output.toolExecution.availableMinutes} minutes
      </p>

      <p>
        Scheduled Time: {entry.output.toolExecution.scheduledMinutes} minutes
      </p>

      <p>
        Remaining Time: {entry.output.toolExecution.remainingMinutes} minutes
      </p>

      <p>
        Assignments Checked: {entry.output.toolExecution.assignmentsChecked}
      </p>

      <p>
        Sessions Checked: {entry.output.toolExecution.sessionsChecked}
      </p>

      <p>
        Issues Detected: {entry.output.toolExecution.issuesDetected}
      </p>

    </div>

    <h6 className="text-sm font-semibold text-violet-200 mt-3">
      Validation Checks Performed
    </h6>

    {entry.output.toolExecution.validationChecks?.map((check, i) => (
      <p key={i} className="text-xs text-slate-300 mt-1">
        • {check}
      </p>
    ))}

    {entry.output.toolExecution.issues?.map((issue, i) => (
      <p key={i} className="text-xs text-red-400 mt-1">
        ⚠ {issue}
      </p>
    ))}

  </div>
)}
        <details className="mt-3">
          <summary className="cursor-pointer text-indigo-300">
            View Agent Output
          </summary>

          <pre className="text-xs text-slate-300 whitespace-pre-wrap break-words mt-2">
            {JSON.stringify(entry.output, null, 2)}
          </pre>
        </details>
      </div>
    ))}

  </div>
)}
  {agentError && (
    <p className="text-sm text-red-400 mt-3">
      {agentError}
    </p>
  )}
</div>
{agentPlan && (
  <div className="rounded-xl bg-[#202a40] border border-violet-500/50 p-5 mb-5">

    <h3 className="text-xl font-bold text-violet-300 mb-3">
      AI Generated Study Plan
    </h3>

    <p className="text-green-400 font-semibold mb-3">
      ✓ Approved by Reviewer Agent
    </p>

    <p className="mb-2">
      Total Study Time: {agentPlan.totalMinutes} minutes
    </p>

    <p className="mb-4">
      Revisions Completed: {agentRevisions}
    </p>

    <p className="text-slate-300 mb-4">
      {String(agentPlan.summary || "")}
    </p>

    {agentPlan.schedule?.map((session, index) => (
      <div
        key={index}
        className="rounded-lg bg-[#151d30] p-4 mb-3"
      >
        <h4 className="font-semibold text-violet-200">
          {index + 1}. {String(session.assignment)}
        </h4>

        <p className="text-yellow-400">
          Duration: {session.minutes} minutes
        </p>

        <p className="text-sm text-slate-300 mt-2">
          {String(session.reason || "")}
        </p>
      </div>
    ))}

  </div>
)}
          <div className="space-y-3">
            {getStudyPlan().map((recommendation, index) => (
              
          <div
           key={index}
          className="whitespace-pre-line rounded-lg border border-violet-500/25 bg-[#202a40] p-4 leading-7"
>
           {recommendation}
          </div>

            ))}
          </div>
        </section>
        
<section id="assistant" className="mt-8 rounded-2xl border border-violet-400/20 bg-[#151d30] p-6 shadow-lg">
  <h2 className="mb-4 text-2xl font-semibold text-violet-300">
    Ask Gemini AI Study Assistant
  </h2>

  <p className="mb-4 text-slate-300">
    Ask questions about studying, assignments, exams,
    or time management.
  </p>

  <form onSubmit={askGemini} className="space-y-4">
    <textarea
      value={chatMessage}
      onChange={(e) => setChatMessage(e.target.value)}
      placeholder="Example: Create a study plan for my cybersecurity exam."
      className="w-full rounded-lg bg-[#202a40] p-3 text-white"
      rows={4}
      required
    />

    <button
      type="submit"
      disabled={chatLoading}
      className="rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-bold text-white disabled:opacity-50"
    >
      {chatLoading ? "Gemini is thinking..." : "Ask Gemini AI"}
    </button>
  </form>

  {chatError && (
    <p className="mt-4 text-red-400">{chatError}</p>
  )}

  {chatReply && (
    <div className="mt-6 whitespace-pre-wrap rounded-lg bg-[#202a40] p-4 leading-7">
      <h3 className="mb-3 font-semibold text-emerald-400">
        Gemini AI Response
      </h3>
      {chatReply}
    </div>
  )}
</section>
          </div>
        </div>
        <footer className="mt-10 border-t border-violet-400/20 pt-6 text-center text-sm text-slate-400">
          <p className="font-semibold text-violet-300">AI Study Planner Agent</p>
          <p className="mt-1">Angel Elliott · Kean University · Information Technology</p>
          <p className="mt-1 text-xs">TECH 3500 · Multi-agent AI productivity project</p>
        </footer>
      </div>
    </main>
  );
}

function PomodoroTimer() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [studyDuration, setStudyDuration] = useState(25);

  useEffect(() => {
    if (!isRunning) return;

    if (seconds === 0) {
      setIsRunning(false);
      setIsBreak(!isBreak);
      setSeconds(isBreak ? studyDuration * 60 : 5 * 60);
      return;
    }

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, seconds, isBreak, studyDuration]);

  const resetTimer = () => {
  setIsRunning(false);
  setIsBreak(false);
  setSeconds(studyDuration * 60);
};

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    <div
      className="pomodoro-container"
      style={{
        width: isMinimized ? "150px" : "220px",
        padding: isMinimized ? "8px" : "15px"
      }}
    >
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <h2>Study Timer</h2>

        <button
          type="button"
          onClick={() => setIsMinimized(prev => !prev)}
          aria-label={isMinimized ? "Expand timer" : "Minimize timer"}
          aria-expanded={!isMinimized}
          style={{
            background: "#334155",
            color: "white",
            padding: "2px 10px",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          {isMinimized ? "+" : "−"}
        </button>
      </div>

      <div className="relative mx-auto my-3" style={{width: isMinimized ? 88 : 150, height: isMinimized ? 88 : 150}}>
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#35304c" strokeWidth="7" />
          <circle cx="60" cy="60" r="52" fill="none" stroke={isBreak ? "#34d399" : "#a78bfa"} strokeWidth="7" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - Math.max(0, Math.min(1, seconds / ((isBreak ? 5 : studyDuration) * 60))))} transform="rotate(-90 60 60)" className="motion-safe:transition-all motion-safe:duration-500" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div id="timer" style={{fontSize: isMinimized ? "1.15rem" : "2rem", margin: 0}}>{String(minutes).padStart(2, "0")}:{String(remainingSeconds).padStart(2, "0")}</div>
          {!isMinimized && <span className="text-[10px] tracking-widest text-violet-300">{isBreak ? "BREAK" : "FOCUS"}</span>}
        </div>
      </div>

     {!isMinimized && (
  <>
    <select
      value={studyDuration}
      disabled={isRunning}
      onChange={(e) => {
        const duration = Number(e.target.value);
        setStudyDuration(duration);
        setSeconds(duration * 60);
        setIsRunning(false);
        setIsBreak(false);
      }}
      style={{
        background: "#0f172a",
        color: "white",
        border: "1px solid #334155",
        borderRadius: "6px",
        padding: "6px",
        width: "100%",
        marginBottom: "8px"
      }}
    >
      <option value={15}>15 minutes</option>
      <option value={25}>25 minutes</option>
      <option value={45}>45 minutes</option>
      <option value={60}>60 minutes</option>
    </select>

    <div className="controls">
            <button onClick={() => setIsRunning(true)}>
              Start
            </button>

            <button onClick={() => setIsRunning(false)}>
              Pause
            </button>

            <button onClick={resetTimer}>
              Reset
            </button>
          </div>

          <div id="status">
            {isBreak ? "Break Time" : "Study Time"}
          </div>
        </>
      )}
    </div>
  );
}

function getPriority(item) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(item.deadline + "T00:00:00");
  const daysLeft = Math.round(
    (deadline - today) / (1000 * 60 * 60 * 24)
  );

  const difficulty = String(item.difficulty).toLowerCase();

  if (item.completed) {
    return { label: "Completed", color: "#94a3b8" };
  }

  if (daysLeft < 0) {
    return { label: "Overdue", color: "#ef4444" };
  }

  if (daysLeft <= 2 || difficulty === "high" || difficulty === "hard") {
    return { label: "High Priority", color: "#fb923c" };
  }

  if (daysLeft <= 7 || difficulty === "medium") {
    return { label: "Medium Priority", color: "#eab308" };
  }

  return { label: "Low Priority", color: "#22c55e" };
}

function AgentTeam() {
  const agents = [
    ["01", "Intake Agent", "Analyzes assignments and workload", "#38bdf8"],
    ["02", "Planning Agent", "Builds a personalized schedule", "#a78bfa"],
    ["03", "Reviewer Agent", "Validates plans and requests revisions", "#34d399"],
    ["04", "Presenter Agent", "Delivers the approved study plan", "#fbbf24"],
  ];
  return (
    <section className="rounded-2xl border border-violet-400/20 bg-[#151d30] p-5 shadow-lg">
      <h2 className="text-xl font-bold text-violet-200">Meet Your AI Agent Team</h2>
      <p className="text-sm text-slate-400 mt-1 mb-4">Four specialized agents, one collaborative workflow.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {agents.map(([number, name, description, color]) => (
          <div key={name} className="rounded-xl border border-white/10 bg-[#202a40] p-3 motion-safe:transition-transform motion-safe:hover:-translate-y-1">
            <span className="inline-flex rounded-lg px-2 py-1 text-xs font-bold mb-2" style={{color, backgroundColor: color + "18"}}>{number}</span>
            <h3 className="font-semibold text-sm" style={{color}}>{name}</h3>
            <p className="text-xs text-slate-300 mt-1">{description}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-violet-300">Intake → Planning → Review → Present (if approved)</p>
      <p className="mt-1 text-xs text-slate-400">If rejected: Review → Planning, up to two revisions.</p>
    </section>
  );
}

function PriorityOverview({ assignments }) {
  const categories = [
    ["Overdue", "#ef4444"], ["High Priority", "#fb923c"],
    ["Medium Priority", "#eab308"], ["Low Priority", "#34d399"],
    ["Completed", "#94a3b8"],
  ];
  const total = assignments.length;
  let offset = 0;
  const segments = categories.map(([label, color]) => {
    const count = assignments.filter(item => getPriority(item).label === label).length;
    const start = offset;
    const percent = total ? count / total * 100 : 0;
    offset += percent;
    return {label, color, count, start, percent};
  });
  return (
    <section className="rounded-2xl border border-violet-400/20 bg-[#151d30] p-5 shadow-lg">
      <h2 className="text-xl font-bold text-violet-200">Assignment Overview</h2>
      <p className="text-sm text-slate-400 mt-1 mb-4">Live breakdown of your priorities.</p>
      <div className="flex flex-wrap items-center justify-center gap-5">
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
            <circle cx="60" cy="60" r="48" fill="none" stroke="#30354b" strokeWidth="13" />
            {segments.filter(item => item.count > 0).map(item => (
              <circle key={item.label} cx="60" cy="60" r="48" fill="none" stroke={item.color} strokeWidth="13" pathLength="100" strokeDasharray={`${item.percent} ${100-item.percent}`} strokeDashoffset={-item.start} transform="rotate(-90 60 60)" />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-bold text-violet-200">{total}</span><span className="text-xs text-slate-400">Assignments</span></div>
        </div>
        <div className="flex-1 min-w-[140px] space-y-3">
          {segments.map(item => <div key={item.label} className="flex items-center gap-2 text-xs"><span className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor:item.color}}/><span className="text-slate-300">{item.label}</span><span className="ml-auto font-bold">{item.count}</span></div>)}
        </div>
      </div>
    </section>
  );
}
