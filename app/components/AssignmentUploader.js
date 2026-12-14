
"use client";

import { useState } from "react";

export default function AssignmentUploader({
  onSaveAssignment,
}) {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState([]);
  const [saved, setSaved] = useState(false);
  const [softwarePlans, setSoftwarePlans] = useState([]);
  const [setupActivity, setSetupActivity] = useState([]);
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupError, setSetupError] = useState("");
  const [localToken, setLocalToken] = useState("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [executingSetup, setExecutingSetup] = useState(null);
  const [executionResults, setExecutionResults] = useState({});

  async function analyzeAssignment() {
    if (!file) {
      setError("Please select a PDF assignment.");
      return;
    }

    setLoading(true);
    setExecutionResults({});
    setPermissionConfirmed(false);
    setLocalToken("");
    setSoftwarePlans([]);
    setSetupActivity([]);
    setSetupError("");
    setSaved(false);
    setError("");
    setAnalysis(null);
    setCompleted([]);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/analyze-assignment", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

async function executeSoftwareSetup(plan) {
  if (
    !permissionConfirmed ||
    !localToken.trim() ||
    analysis?.aiPermission !== "Allowed" ||
    executingSetup
  ) {
    return;
  }

  const approved = window.confirm(
    `Install ${plan.packages.join(", ")} in a separate local project folder?`
  );

  if (!approved) return;

  setExecutingSetup(plan.id);
  setSetupError("");

  try {
    const response = await fetch("/api/execute-setup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-local-setup-token": localToken.trim(),
      },
      body: JSON.stringify({
        setup: plan.id,
        aiPermission: analysis.aiPermission,
        permissionConfirmed: true,
        approved: true,
      }),
    });

    const data = await response.json();

    setSetupActivity((previous) => [
      ...previous,
      ...(data.activity || []),
    ]);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Installation failed.");
    }

    setExecutionResults((previous) => ({
      ...previous,
      [plan.id]: data,
    }));

    setSoftwarePlans((previous) =>
      previous.map((item) =>
        item.id === plan.id
          ? { ...item, status: "Completed" }
          : item
      )
    );

  } catch (error) {
    setSetupError(error.message);
  } finally {
    setExecutingSetup(null);
    setLocalToken("");
    setPermissionConfirmed(false);
  }
}

  async function prepareSoftwareSetup() {
  setSetupLoading(true);
  setSetupError("");
  setSoftwarePlans([]);
  setSetupActivity([]);

  try {
    const response = await fetch("/api/software-setup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requiredSoftware: [
  ...(analysis.requiredSoftware || []),
  ...(analysis.requirements || []),
  ...(analysis.setupCommands || []),
],
        aiPermission: analysis.aiPermission,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Software setup failed.");
    }

    setSoftwarePlans(data.plans);
    setSetupActivity(data.activity);

  } catch (error) {
    setSetupError(error.message);
  } finally {
    setSetupLoading(false);
  }
}
  function saveAssignment() {
  if (saved) return;

  if (!analysis.title?.trim()) {
    setError("Please enter an assignment title.");
    return;
  }

  if (!analysis.course?.trim()) {
    setError("Please enter your course name.");
    return;
  }

  if (!analysis.dueDate) {
    setError("Please select a due date.");
    return;
  }

  if (
    analysis.assignedDate &&
    analysis.dueDate < analysis.assignedDate
  ) {
    setError("Due date cannot be before the assigned date.");
    return;
  }

  setError("");

  onSaveAssignment({
    ...analysis,
    difficulty: ["Easy", "Medium", "Hard"].includes(
      analysis.difficulty
    )
      ? analysis.difficulty
      : "Medium",
  });

  setSaved(true);
}
  function toggleTask(index) {
    setCompleted((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  }

  function renderList(title, items) {
    if (!Array.isArray(items) || !items.length) return null;

    return (
      <div className="rounded-xl bg-[#202a40] p-4">
        <h3 className="mb-3 font-semibold text-violet-300">
          {title}
        </h3>

        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-300">
          {items.map((item, index) => (
            <li key={index}>{String(item)}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <section className="my-6 rounded-2xl border border-violet-400/20 bg-[#151d30] p-6 text-white shadow-lg">

      <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">
        INTELLIGENT ACADEMIC WORKSPACE
      </p>

      <h2 className="text-2xl font-bold">
        AI Assignment Analyzer
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Upload real assignments from your courses and let AI
        identify requirements, deadlines, software, and deliverables.
      </p>

      <div className="mt-5 rounded-xl border-2 border-dashed border-violet-500/50 bg-[#101729] p-6 text-center">

        <div className="mb-3 text-4xl">📄</div>

        <h3 className="text-lg font-semibold">
          Upload Assignment PDF
        </h3>

        <p className="mb-4 text-sm text-slate-400">
          PDF files up to 4 MB
        </p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={loading || !!executingSetup || setupLoading}
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
            setAnalysis(null);
            setError("");
            setCompleted([]);
          }}
          className="w-full rounded-lg bg-[#202a40] p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-violet-600 file:px-4 file:py-2 file:text-white"
        />

        {file && (
          <p className="mt-3 text-sm text-violet-300">
            Selected: {file.name}
          </p>

        )}

        <p className="mt-3 text-xs text-slate-400">
          Extracted document text is sent to Google Gemini for
          analysis. Do not upload confidential information.
        </p>

        <button
          type="button"
          onClick={analyzeAssignment}
          disabled={loading || !file || !!executingSetup || setupLoading}
          className="mt-4 w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold transition hover:bg-violet-500 disabled:opacity-50"
        >
          {loading
            ? "AI Agent Analyzing Assignment..."
            : "Analyze Assignment with AI"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </div>
      )}

      {analysis && (
        <div className="mt-6 space-y-5">

          <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
            ✓ Assignment analysis completed successfully.
          </div>

          <div className="rounded-xl bg-[#202a40] p-5">
            <h3 className="text-xl font-bold text-violet-300">
              {analysis.title}
            </h3>

            <p className="mt-2 text-sm text-slate-300">
              {analysis.summary}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Course", analysis.course],
              ["Assigned Date", analysis.assignedDate],
              ["Due Date", analysis.dueDate],
              ["Due Time", analysis.dueTime],
              ["Difficulty", analysis.difficulty],
              [
                "Estimated Study Time",
                analysis.estimatedHours
                  ? `${analysis.estimatedHours} hours`
                  : null,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-[#202a40] p-4"
              >
                <p className="text-xs text-slate-400">
                  {label}
                </p>

                <p className="mt-1 font-semibold">
                  {value || "Not specified"}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-[#202a40] p-5">

            <h3 className="mb-3 font-bold text-violet-300">
              🛡️ AI Permission Analysis
            </h3>

            <p
              className={`font-bold ${
                analysis.aiPermission === "Allowed"
                  ? "text-green-400"
                  : analysis.aiPermission === "Prohibited"
                  ? "text-red-400"
                  : "text-yellow-400"
              }`}
            >
              {analysis.aiPermission || "Unknown"}
            </p>

            <p className="mt-2 text-sm text-slate-300">
              {analysis.aiPolicyExplanation}
            </p>

            {analysis.aiPolicyEvidence && (
              <blockquote className="mt-3 border-l-2 border-violet-400 pl-3 text-sm italic text-slate-400">
                {analysis.aiPolicyEvidence}
              </blockquote>
            )}

            <p className="mt-3 text-xs text-yellow-300">
              Confirm your instructor's AI policy before using
              AI to complete assignment work.
            </p>
          </div>

<div className="rounded-xl border border-violet-500/30 bg-[#202a40] p-5">

  <h3 className="mb-2 text-xl font-bold text-violet-300">
    📅 Save to My Assignments
  </h3>

  <p className="mb-4 text-sm text-slate-400">
    Review the extracted information and fill in any
    missing assignment details.
  </p>

  <div className="grid gap-4 sm:grid-cols-2">

    {[
      ["Assignment Name", "title", "text"],
      ["Course Name", "course", "text"],
      ["Assigned Date", "assignedDate", "date"],
      ["Due Date", "dueDate", "date"],
      ["Due Time", "dueTime", "time"],
    ].map(([label, field, type]) => (
      <label key={field} className="block">

        <span className="mb-2 block text-sm text-slate-300">
          {label}
        </span>

        <input
          type={type}
          value={analysis[field] || ""}
          disabled={saved}
          onChange={(e) =>
            setAnalysis((previous) => ({
              ...previous,
              [field]: e.target.value,
            }))
          }
          className="w-full rounded-lg border border-violet-500/20 bg-[#151d30] p-3 text-white"
        />

      </label>
    ))}

    <label className="block">

      <span className="mb-2 block text-sm text-slate-300">
        Difficulty
      </span>

      <select
        value={analysis.difficulty || "Medium"}
        disabled={saved}
        onChange={(e) =>
          setAnalysis((previous) => ({
            ...previous,
            difficulty: e.target.value,
          }))
        }
        className="w-full rounded-lg bg-[#151d30] p-3 text-white"
      >
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Hard">Hard</option>
      </select>

    </label>

  </div>

  <button
    type="button"
    onClick={saveAssignment}
    disabled={saved}
    className="mt-5 w-full rounded-xl bg-violet-600 p-3 font-semibold text-white hover:bg-violet-500 disabled:bg-green-700"
  >
    {saved
      ? "✓ Assignment Saved Successfully"
      : "Save to My Assignments"}
  </button>

  {error && (
    <p className="mt-3 text-sm text-red-400">
      {error}
    </p>
  )}

</div>

<div className="rounded-xl border border-blue-500/30 bg-[#202a40] p-5">

  <h3 className="mb-2 text-xl font-bold text-blue-300">
    ⚙️ Automated Software Setup Agent
  </h3>

  <p className="mb-4 text-sm text-slate-400">
    Identify required dependencies and prepare an approved
    software installation plan for this assignment.
  </p>

  {analysis.aiPermission !== "Allowed" && (
    <div className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-300">
      Automatic software setup is blocked because explicit
      AI permission has not been established.
    </div>
  )}

  <button
    type="button"
    onClick={prepareSoftwareSetup}
    disabled={
  setupLoading ||
  loading ||
  !!executingSetup ||
  analysis.aiPermission !== "Allowed"
}
    className="w-full rounded-xl bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {setupLoading
      ? "Preparing Software Environment..."
      : "Prepare Software Environment"}
  </button>

  {setupError && (
    <div className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
      {setupError}
    </div>
  )}

  {softwarePlans.map((plan) => (
    <div
      key={plan.id}
      className="mt-4 rounded-xl bg-[#151d30] p-4"
    >

      <h4 className="font-bold text-blue-300">
        {plan.name}
      </h4>

      <p className="mt-2 text-sm text-slate-400">
        Required packages: {plan.packages.join(", ")}
      </p>

      <pre className="mt-3 overflow-x-auto rounded-lg bg-black/30 p-3 text-sm text-green-300">
        {plan.command}
      </pre>

      <p className="mt-3 text-sm text-yellow-300">
        Status: {plan.status}
      </p>

{plan.status !== "Completed" && (
  <div className="mt-4 space-y-3">

    <label className="flex items-center gap-3 rounded-lg bg-[#202a40] p-3 text-sm text-slate-300">
      <input
        type="checkbox"
        checked={permissionConfirmed}
        onChange={(e) =>
          setPermissionConfirmed(e.target.checked)
        }
        disabled={!!executingSetup}
        className="h-5 w-5 accent-violet-500"
      />

      I have verified permission for AI-assisted software setup.
    </label>

    <input
      type="password"
      autoComplete="off"
      placeholder="Enter your local security key"
      value={localToken}
      onChange={(e) => setLocalToken(e.target.value)}
      disabled={!!executingSetup}
      className="w-full rounded-lg border border-violet-500/30 bg-[#202a40] p-3 text-white"
    />

    <button
      type="button"
      onClick={() => executeSoftwareSetup(plan)}
      disabled={
        !permissionConfirmed ||
        !localToken.trim() ||
        !!executingSetup ||
        setupLoading ||
        loading
      }
      className="w-full rounded-xl bg-green-600 p-3 font-semibold text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {executingSetup === plan.id
        ? "Installing and Verifying Packages..."
        : "Approve & Install Software"}
    </button>

    <p className="text-xs text-slate-400">
      Local installation only. Packages are installed
      in a separate project folder.
    </p>

  </div>
)}

{executionResults[plan.id] && (
  <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4">

    <h4 className="mb-3 font-bold text-green-400">
      ✓ Installation Successful
    </h4>

    <p className="mb-2 text-sm text-slate-300">
      Verified Packages:
    </p>

    {executionResults[plan.id].installedPackages.map((pkg) => (
      <div
        key={pkg.name}
        className="mb-2 flex justify-between rounded-lg bg-[#151d30] p-3"
      >
        <span className="text-white">{pkg.name}</span>
        <span className="text-green-400">v{pkg.version}</span>
      </div>
    ))}

    <p className="mt-3 text-sm text-slate-300">
      Installation Time: {executionResults[plan.id].durationSeconds} seconds
    </p>

    <p className="mt-2 break-all text-sm text-blue-300">
      Project Folder: {executionResults[plan.id].directory}
    </p>

    <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-black/30 p-3 text-xs text-green-300">
      {executionResults[plan.id].output}
    </pre>

  </div>
)}

    </div>
  ))}

  {setupActivity.length > 0 && (
    <div className="mt-5 rounded-xl bg-[#151d30] p-4">

      <h4 className="mb-3 font-bold text-violet-300">
        Software Agent Activity
      </h4>

      {setupActivity.map((activity, index) => (
        <div
          key={index}
          className="mb-2 rounded-lg bg-[#202a40] p-3"
        >
          <p className="text-sm font-semibold text-blue-300">
            {activity.agent}
          </p>

          <p className="mt-1 text-sm text-slate-300">
            {activity.message}
          </p>
        </div>
      ))}

    </div>
  )}

</div>

          {renderList(
            "Required Software",
            analysis.requiredSoftware
          )}

          {renderList(
            "Assignment Requirements",
            analysis.requirements
          )}

          {renderList(
            "Submission Deliverables",
            analysis.deliverables
          )}

          {Array.isArray(analysis.setupCommands) &&
            analysis.setupCommands.length > 0 && (
              <div className="rounded-xl bg-[#080d18] p-5">
                <h3 className="mb-3 font-bold text-green-400">
                  💻 Recommended Environment Setup
                </h3>

                {analysis.setupCommands.map((command, index) => (
                  <div
                    key={index}
                    className="mb-3 rounded-lg bg-[#151d30] p-3"
                  >
                    <code className="break-all text-sm text-green-300">
                      {String(command)}
                    </code>
                  </div>
                ))}

                <p className="text-xs text-slate-400">
                  Suggested commands only. Review them before
                  running anything in your terminal.
                </p>
              </div>
            )}

          {Array.isArray(analysis.checklist) &&
            analysis.checklist.length > 0 && (
              <div className="rounded-xl bg-[#202a40] p-5">

                <h3 className="mb-3 font-bold text-violet-300">
                  Assignment Completion Checklist
                </h3>

                <p className="mb-3 text-sm text-slate-400">
                  {completed.length} of {analysis.checklist.length}
                  {" "}tasks completed
                </p>

                <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{
                      width: `${
                        (completed.length /
                          analysis.checklist.length) *
                        100
                      }%`,
                    }}
                  />
                </div>

                {analysis.checklist.map((task, index) => (
                  <label
                    key={index}
                    className="mb-3 flex cursor-pointer items-start gap-3"
                  >
                    <input
                      type="checkbox"
                      checked={completed.includes(index)}
                      onChange={() => toggleTask(index)}
                      className="mt-1 accent-violet-500"
                    />

                    <span
                      className={
                        completed.includes(index)
                          ? "text-slate-500 line-through"
                          : "text-slate-200"
                      }
                    >
                      {String(task)}
                    </span>
                  </label>
                ))}
              </div>
            )}
        </div>
      )}
    </section>
  );
}
