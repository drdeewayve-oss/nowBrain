import { useState, useEffect, useRef } from "react";

const TASK_COLORS = [
{ bg: "#ff6b3520", border: "#ff6b35", dot: "#ff6b35" },
{ bg: "#00d4aa20", border: "#00d4aa", dot: "#00d4aa" },
{ bg: "#a855f720", border: "#a855f7", dot: "#a855f7" },
{ bg: "#ffd60a20", border: "#ffd60a", dot: "#ffd60a" },
{ bg: "#f471b520", border: "#f471b5", dot: "#f471b5" },
];

const FOCUS_DURATIONS = [5, 10, 15, 25, 45];
const CELEBRATIONS = [
"FIRE You are on fire!", "BOLT That is the one!", "TARGET Nailed it!",
"STAR Legend behavior!", "SPARKLES Brain wins this round!", "ROCKET Lets goooo!",
];

function useTimer(onComplete) {
const [seconds, setSeconds] = useState(0);
const [running, setRunning] = useState(false);
const [total, setTotal] = useState(0);
const intervalRef = useRef(null);

useEffect(() => {
if (running && seconds > 0) {
intervalRef.current = setInterval(() => {
setSeconds((s) => {
if (s <= 1) {
clearInterval(intervalRef.current);
setRunning(false);
onComplete && onComplete();
return 0;
}
return s - 1;
});
}, 1000);
}
return () => clearInterval(intervalRef.current);
}, [running]);

const start = (mins) => {
const secs = mins * 60;
setTotal(secs);
setSeconds(secs);
setRunning(true);
};

const pause = () => { clearInterval(intervalRef.current); setRunning(false); };
const resume = () => setRunning(true);
const reset = () => { clearInterval(intervalRef.current); setRunning(false); setSeconds(0); setTotal(0); };

const progress = total > 0 ? ((total - seconds) / total) * 100 : 0;
const m = Math.floor(seconds / 60);
const s = seconds % 60;
const display = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

return { display, progress, running, seconds, total, start, pause, resume, reset };
}

function CircleTimer({ progress, display, running, size = 180 }) {
const r = (size / 2) - 12;
const circ = 2 * Math.PI * r;
const dash = (progress / 100) * circ;
return (
<div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
<svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
<circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#2e2c45" strokeWidth="8" />
<circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#ff6b35" strokeWidth="8"
strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - dash}
style={{ transition: "stroke-dashoffset 0.5s ease" }} />
</svg>
<div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
<div style={{ fontSize: 34, fontFamily: "monospace", fontWeight: 700, color: "#f4f0ff", letterSpacing: 2 }}>{display}</div>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginTop: 4 }}>
{running ? "focusing" : progress > 0 ? "paused" : "ready"}
</div>
</div>
</div>
);
}

const playNotificationSound = () => {
// Create a simple beep sound using Web Audio API (iOS compatible)
try {
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const oscillator = audioContext.createOscillator();
const gainNode = audioContext.createGain();

oscillator.connect(gainNode);
gainNode.connect(audioContext.destination);

oscillator.frequency.value = 800;
oscillator.type = "sine";

gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

oscillator.start(audioContext.currentTime);
oscillator.stop(audioContext.currentTime + 0.5);
} catch (e) {
console.log("Audio context not available");
}
};

export default function App() {
const [view, setView] = useState("focus");
const [tasks, setTasks] = useState(() => {
const saved = localStorage.getItem("nowbrain_tasks");
return saved ? JSON.parse(saved) : [{ text: "Tap a task to focus on it", tag: "example", done: false }];
});
const [brainDump, setBrainDump] = useState(() => {
const saved = localStorage.getItem("nowbrain_braindump");
return saved ? JSON.parse(saved) : [];
});
const [activeIdx, setActiveIdx] = useState(() => {
const saved = localStorage.getItem("nowbrain_activeIdx");
return saved ? parseInt(saved) : 0;
});
const [newTask, setNewTask] = useState("");
const [newTag, setNewTag] = useState("");
const [doneCount, setDoneCount] = useState(() => {
const saved = localStorage.getItem("nowbrain_doneCount");
return saved ? parseInt(saved) : 0;
});
const [toast, setToast] = useState("");
const [selectedMins, setSelectedMins] = useState(() => {
const saved = localStorage.getItem("nowbrain_selectedMins");
return saved ? parseInt(saved) : 25;
});
const [dumpText, setDumpText] = useState("");

// Save tasks to localStorage whenever they change
useEffect(() => {
localStorage.setItem("nowbrain_tasks", JSON.stringify(tasks));
}, [tasks]);

// Save brainDump to localStorage whenever it changes
useEffect(() => {
localStorage.setItem("nowbrain_braindump", JSON.stringify(brainDump));
}, [brainDump]);

// Save activeIdx to localStorage
useEffect(() => {
localStorage.setItem("nowbrain_activeIdx", activeIdx);
}, [activeIdx]);

// Save doneCount to localStorage
useEffect(() => {
localStorage.setItem("nowbrain_doneCount", doneCount);
}, [doneCount]);

// Save selectedMins to localStorage
useEffect(() => {
localStorage.setItem("nowbrain_selectedMins", selectedMins);
}, [selectedMins]);

const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };
const timer = useTimer(() => {
playNotificationSound();
showToast("Session complete! Take a break.");
});

const addTask = () => {
if (!newTask.trim()) return;
setTasks(t => [...t, { text: newTask.trim(), tag: newTag.trim() || null, done: false }]);
setNewTask(""); setNewTag("");
};

const toggleTask = (i) => {
const updated = tasks.map((t, idx) => idx === i ? { ...t, done: !t.done } : t);
setTasks(updated);
if (!tasks[i].done) {
setDoneCount(c => c + 1);
playNotificationSound();
showToast(["Great job!", "Keep going!", "One down!", "You did it!"][Math.floor(Math.random()*4)]);
}
};

const pending = tasks.filter(t => !t.done);
const done = tasks.filter(t => t.done);
const activeTask = pending[activeIdx % Math.max(pending.length, 1)];

const navItems = [
{ id: "focus", label: "Focus", icon: "⏱" },
{ id: "tasks", label: "Tasks", icon: "✦" },
{ id: "brain", label: "Dump", icon: "🧠" },
];

return (
<div style={{ minHeight: "100vh", background: "#0f0e17", fontFamily: "system-ui, sans-serif", color: "#f4f0ff", paddingBottom: 80 }}>
{/* Header */}
<div style={{ background: "#1a1829", borderBottom: "1px solid #2e2c45", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
<div>
<div style={{ fontFamily: "Georgia, serif", fontSize: 19, fontWeight: 700 }}>
<span style={{ color: "#ff6b35" }}>now</span>brain
</div>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 2, textTransform: "uppercase" }}>adhd time system</div>
</div>
{doneCount > 0 && <div style={{ background: "#00d4aa20", border: "1px solid #00d4aa", borderRadius: 20, padding: "5px 12px", fontSize: 12, color: "#00d4aa" }}>{doneCount} done 🎉</div>}
</div>

{/* Toast */}
<div style={{ position: "fixed", top: 72, left: "50%", transform: "translateX(-50%)", background: "#ff6b35", color: "#fff", borderRadius: 30, padding: "9px 22px", fontSize: 14, fontWeight: 700, zIndex: 999, transition: "opacity 0.3s", opacity: toast ? 1 : 0, pointerEvents: "none", boxShadow: "0 6px 24px #ff6b3540", whiteSpace: "nowrap" }}>
{toast}
</div>

<div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px 0" }}>

{/* FOCUS VIEW */}
{view === "focus" && (
<div>
<div style={{ background: "#211f35", borderRadius: 14, padding: 18, border: "1px solid #2e2c45", marginBottom: 16 }}>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>now working on</div>
<div style={{ fontSize: 16, fontWeight: 600, color: activeTask ? "#f4f0ff" : "#7b7a99" }}>
{activeTask ? activeTask.text : "Add tasks in the Tasks tab →"}
</div>
</div>

<div style={{ background: "#211f35", borderRadius: 20, padding: 24, border: "1px solid #2e2c45", marginBottom: 16 }}>
<CircleTimer progress={timer.progress} display={timer.total > 0 ? timer.display : `${String(selectedMins).padStart(2,"0")}:00`} running={timer.running} />

{!timer.running && timer.total === 0 && (
<div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 18 }}>
{FOCUS_DURATIONS.map(m => (
<button key={m} onClick={() => setSelectedMins(m)} style={{ background: selectedMins === m ? "#ff6b35" : "#1a1829", border: `1px solid ${selectedMins === m ? "#ff6b35" : "#2e2c45"}`, borderRadius: 10, padding: "7px 11px", color: selectedMins === m ? "#fff" : "#7b7a99", fontSize: 12, cursor: "pointer", fontWeight: selectedMins === m ? 700 : 400 }}>{m}m</button>
))}
</div>
)}

<div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
{timer.total === 0 ? (
<button onClick={() => timer.start(selectedMins)} style={{ background: "#ff6b35", border: "none", borderRadius: 14, padding: "13px 36px", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Start Focus</button>
) : (
<>
<button onClick={timer.running ? timer.pause : timer.resume} style={{ background: timer.running ? "#ffd60a20" : "#00d4aa20", border: `1px solid ${timer.running ? "#ffd60a" : "#00d4aa"}`, borderRadius: 14, padding: "11px 24px", color: timer.running ? "#ffd60a" : "#00d4aa", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{timer.running ? "Pause" : "Resume"}</button>
<button onClick={timer.reset} style={{ background: "#1a1829", border: "1px solid #2e2c45", borderRadius: 14, padding: "11px 18px", color: "#7b7a99", fontSize: 13, cursor: "pointer" }}>Reset</button>
</>
)}
</div>
</div>

{pending.length > 1 && (
<div style={{ background: "#211f35", borderRadius: 14, padding: 16, border: "1px solid #2e2c45" }}>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginBottom: 10 }}>switch task</div>
<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
{pending.slice(0, 4).map((t, i) => {
const realIdx = tasks.indexOf(t);
return (
<button key={i} onClick={() => setActiveIdx(i)} style={{ background: i === activeIdx % pending.length ? "#ff6b3520" : "#1a1829", border: `1px solid ${i === activeIdx % pending.length ? "#ff6b35" : "#2e2c45"}`, borderRadius: 10, padding: "9px 14px", textAlign: "left", color: i === activeIdx % pending.length ? "#ff6b35" : "#f4f0ff", fontSize: 13, cursor: "pointer" }}>{t.text}</button>
);
})}
</div>
</div>
)}
</div>
)}

{/* TASKS VIEW */}
{view === "tasks" && (
<div>
<div style={{ background: "#211f35", borderRadius: 14, padding: 16, border: "1px solid #2e2c45", marginBottom: 16 }}>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginBottom: 12 }}>add task</div>
<input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} placeholder="what needs doing..." style={{ width: "100%", background: "#1a1829", border: "1px solid #2e2c45", borderRadius: 10, padding: "10px 14px", color: "#f4f0ff", fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box", marginBottom: 8 }} />
<div style={{ display: "flex", gap: 8 }}>
<input value={newTag} onChange={e => setNewTag(e.target.value)} placeholder="tag (optional)" style={{ flex: 1, background: "#1a1829", border: "1px solid #2e2c45", borderRadius: 10, padding: "9px 14px", color: "#f4f0ff", fontSize: 13, outline: "none", fontFamily: "inherit" }} />
<button onClick={addTask} style={{ background: "#ff6b35", border: "none", borderRadius: 10, padding: "9px 20px", color: "#fff", fontSize: 15, cursor: "pointer", fontWeight: 700 }}>Add</button>
</div>
</div>

{pending.length > 0 && (
<div style={{ marginBottom: 16 }}>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginBottom: 10 }}>to do · {pending.length}</div>
<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
{tasks.map((t, i) => !t.done && (() => {
const col = TASK_COLORS[i % TASK_COLORS.length];
return (
<div key={i} style={{ background: "#211f35", border: "1px solid #2e2c45", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "flex-start", gap: 10 }}>
<button onClick={() => toggleTask(i)} style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1, background: "transparent", border: `2px solid ${col.dot}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} />
<div style={{ flex: 1 }}>
<div style={{ fontSize: 14, color: "#f4f0ff" }}>{t.text}</div>
{t.tag && <span style={{ display: "inline-block", marginTop: 5, fontSize: 10, background: col.bg, color: col.dot, border: `1px solid ${col.border}`, borderRadius: 20, padding: "2px 8px", letterSpacing: 1, textTransform: "uppercase" }}>{t.tag}</span>}
</div>
<button onClick={() => setTasks(tasks.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", color: "#7b7a99", cursor: "pointer", fontSize: 16 }}>×</button>
</div>
);
})())}
</div>
</div>
)}

{done.length > 0 && (
<div>
<div style={{ fontSize: 10, color: "#7b7a99", letterSpacing: 3, textTransform: "uppercase", marginBottom: 10 }}>done · {done.length}</div>
<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
{tasks.map((t, i) => t.done && (
<div key={i} style={{ background: "#211f35", border: "1px solid #2e2c45", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, opacity: 0.5 }}>
<button onClick={() => toggleTask(i)} style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, background: "#00d4aa", border: "2px solid #00d4aa", cursor: "pointer", color: "#fff", fontSize: 12 }}>✓</button>
<div style={{ fontSize: 14, color: "#f4f0ff", textDecoration: "line-through", flex: 1 }}>{t.text}</div>
<button onClick={() => setTasks(tasks.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", color: "#7b7a99", cursor: "pointer", fontSize: 16 }}>×</button>
</div>
))}
</div>
</div>
)}

{tasks.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#7b7a99" }}><div style={{ fontSize: 36, marginBottom: 12 }}>✦</div>Add your first task above</div>}
</div>
)}

{/* BRAIN DUMP VIEW */}
{view === "brain" && (
<div>
<div style={{ background: "#a855f720", border: "1px solid #a855f7", borderRadius: 12, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#a855f7", lineHeight: 1.6 }}>
<strong>Brain dump rule:</strong> Get it out, don't organize it. Dump everything here first — then promote to tasks when you're ready.
</div>
<div style={{ background: "#211f35", borderRadius: 14, padding: 18, border: "1px solid #2e2c45" }}>
<div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
<input value={dumpText} onChange={e => setDumpText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && dumpText.trim()) { setBrainDump(b => [...b, dumpText.trim()]); setDumpText(""); } }} placeholder="anything on your mind..." style={{ flex: 1, background: "#1a1829", border: "1px solid #2e2c45", borderRadius: 10, padding: "10px 14px", color: "#f4f0ff", fontSize: 13, outline: "none", fontFamily: "inherit" }} />
<button onClick={() => { if (dumpText.trim()) { setBrainDump(b => [...b, dumpText.trim()]); setDumpText(""); } }} style={{ background: "#ff6b35", border: "none", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 18, cursor: "pointer" }}>+</button>
</div>
{brainDump.length === 0 && <div style={{ textAlign: "center", color: "#7b7a99", fontSize: 12, padding: 20 }}>Drop thoughts here — worries, tasks, ideas, anything</div>}
<div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 300, overflowY: "auto" }}>
{brainDump.map((item, i) => (
<div key={i} style={{ display: "flex", alignItems: "center", gap: 10, background: "#1a1829", borderRadius: 10, padding: "10px 14px", border: "1px solid #2e2c45" }}>
<span style={{ flex: 1, fontSize: 13, color: "#f4f0ff" }}>{item}</span>
<button onClick={() => { setTasks(t => [...t, { text: item, tag: null, done: false }]); setBrainDump(b => b.filter((_, idx) => idx !== i)); setView("tasks"); }} style={{ background: "#00d4aa20", border: "1px solid #00d4aa", borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "#00d4aa", cursor: "pointer" }}>→ task</button>
<button onClick={() => setBrainDump(b => b.filter((_, idx) => idx !== i))} style={{ background: "none", border: "none", color: "#7b7a99", cursor: "pointer", fontSize: 16 }}>×</button>
</div>
))}
</div>
</div>
</div>
)}
</div>

{/* Bottom Nav */}
<div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#1a1829", borderTop: "1px solid #2e2c45", display: "flex", padding: "10px 0 18px" }}>
{navItems.map(item => (
<button key={item.id} onClick={() => setView(item.id)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", padding: "4px 0" }}>
<span style={{ fontSize: 18 }}>{item.icon}</span>
<span style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: view === item.id ? "#ff6b35" : "#7b7a99", fontWeight: view === item.id ? 700 : 400 }}>{item.label}</span>
{view === item.id && <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#ff6b35" }} />}
</button>
))}
</div>
</div>
);
}
