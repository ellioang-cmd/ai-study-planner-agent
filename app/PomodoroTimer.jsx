
"use client";

import { useState, useEffect } from "react";

export default function PomodoroTimer() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    if (seconds === 0) {
      setIsRunning(false);
      setIsBreak(!isBreak);
      setSeconds(isBreak ? 25 * 60 : 5 * 60);
      return;
    }

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, seconds, isBreak]);

  const resetTimer = () => {
    setIsRunning(false);
    setIsBreak(false);
    setSeconds(25 * 60);
  };

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    <div className="pomodoro-container">
      <h2>Pomodoro Study Timer</h2>

      <div id="timer">
        {String(minutes).padStart(2, "0")}:
        {String(remainingSeconds).padStart(2, "0")}
      </div>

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
    </div>
  );
}
