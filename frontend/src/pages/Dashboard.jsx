import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import MoodInsights from "../components/MoodInsights";

const FACTORS = ["Sleep", "Exercise", "Work or study", "Social time", "Family", "Health", "Stress", "Relaxation"];
const PROMPTS = ["What stood out today?", "What affected how you felt?", "What are you grateful for?", "What would help you tomorrow?"];

export default function Dashboard() {
  const [stats, setStats] = useState({ totalEntries: 0, thisWeek: 0, mood: "—" });
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Neutral");
  const [factors, setFactors] = useState([]);
  const [actionPlan, setActionPlan] = useState("");
  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState("All moods");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("mental-journal-user") || "null");

  const loadData = useCallback(async () => {
    const [statsRes, entriesRes] = await Promise.all([api.get("/entries/stats"), api.get("/entries")]);
    setStats(statsRes.data);
    setEntries(entriesRes.data);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("mental-journal-token")) { navigate("/login", { replace: true }); return; }
    loadData().catch((err) => setError(err.response?.data?.message || "Could not load your journal. Please sign in again."));
  }, [loadData, navigate]);

  async function saveEntry(event) {
    event.preventDefault(); setError("");
    try {
      await api.post("/entries", { title, content, mood, factors, actionPlan });
      setTitle(""); setContent(""); setMood("Neutral"); setFactors([]); setActionPlan("");
      await loadData();
    } catch (err) { setError(err.response?.data?.error || "Could not save this entry."); }
  }

  async function deleteEntry(id) {
    if (!window.confirm("Delete this journal entry permanently?")) return;
    try { await api.delete(`/entries/${id}`); await loadData(); }
    catch (err) { setError(err.response?.data?.error || "Could not delete this entry."); }
  }

  async function updateFollowUp(entry, completed) {
    try { await api.put(`/entries/${entry._id}`, { followUp: { ...entry.followUp, completed } }); await loadData(); }
    catch (err) { setError(err.response?.data?.error || "Could not update your follow-up."); }
  }

  async function saveFollowUpReflection(event, entry) {
    event.preventDefault();
    const reflection = new FormData(event.currentTarget).get("reflection");
    try { await api.put(`/entries/${entry._id}`, { followUp: { ...entry.followUp, reflection } }); await loadData(); }
    catch (err) { setError(err.response?.data?.error || "Could not save your follow-up reflection."); }
  }

  async function deleteAll() {
    if (!window.confirm("Permanently delete all your journal entries? This cannot be undone.")) return;
    try { await api.delete("/entries"); await loadData(); }
    catch (err) { setError(err.response?.data?.error || "Could not delete your entries."); }
  }

  function exportEntries() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = "mental-journal-export.json"; link.click(); URL.revokeObjectURL(url);
  }

  function signOut() { localStorage.removeItem("mental-journal-token"); localStorage.removeItem("mental-journal-user"); navigate("/login"); }

  const visibleEntries = useMemo(() => entries.filter((entry) => {
    const haystack = `${entry.title} ${entry.content} ${(entry.factors || []).join(" ")} ${entry.actionPlan || ""}`.toLowerCase();
    return haystack.includes(search.toLowerCase()) && (moodFilter === "All moods" || entry.mood === moodFilter);
  }), [entries, search, moodFilter]);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekEntries = entries.filter((entry) => new Date(entry.createdAt || entry.date).getTime() >= weekAgo);
  const weekFactors = FACTORS.map((factor) => ({ factor, count: weekEntries.filter((entry) => entry.factors?.includes(factor)).length })).filter((item) => item.count).sort((a, b) => b.count - a.count);
  const weekMoods = weekEntries.map((entry) => entry.mood).filter(Boolean);
  const moodCounts = [...new Set(weekMoods)].map((value) => [value, weekMoods.filter((m) => m === value).length]).sort((a, b) => b[1] - a[1]);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 text-gray-800">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">Your journal</h1><p className="text-gray-600">Welcome back{user?.name ? `, ${user.name}` : ""}.</p></div><button onClick={signOut} className="rounded-lg border border-pink-500 px-4 py-2 text-pink-700">Sign out</button></div>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">{[["Entries", stats.totalEntries], ["This week", stats.thisWeek], ["Latest mood", stats.mood]].map(([label, value]) => <div key={label} className="rounded-xl bg-white/85 p-5 shadow"><h2 className="text-sm font-semibold text-pink-600">{label}</h2><p className="mt-1 text-2xl font-bold">{value}</p></div>)}</div>
      <MoodInsights entries={entries} />

      <section className="mb-8 rounded-2xl bg-white/90 p-6 shadow">
        <h2 className="text-xl font-bold">Your week in reflection</h2><p className="mb-4 mt-1 text-sm text-gray-500">A recap of the entries and moods you recorded in the last seven days.</p>
        {weekEntries.length ? <><p>You wrote {weekEntries.length} {weekEntries.length === 1 ? "entry" : "entries"}{moodCounts[0] ? `; ${moodCounts[0][0].toLowerCase()} was your most recorded mood.` : "."}</p>{weekFactors.length > 0 && <p className="mt-2">Topics you tagged most: {weekFactors.slice(0, 3).map((item) => `${item.factor} (${item.count})`).join(", ")}.</p>}<p className="mt-3 text-xs text-gray-500">This recap reflects only the tags and moods you chose; it does not infer causes or diagnose.</p></> : <p className="text-gray-600">Save an entry this week to see your recap.</p>}
      </section>

      <section className="mb-10 rounded-2xl bg-white/90 p-6 shadow">
        <h2 className="mb-1 text-xl font-bold">Guided check-in</h2><p className="mb-4 text-sm text-gray-500">Pick a prompt if it helps, or write freely.</p>
        <div className="mb-4 flex flex-wrap gap-2">{PROMPTS.map((prompt) => <button type="button" key={prompt} onClick={() => setContent((current) => current ? `${current}\n\n${prompt}\n` : `${prompt}\n`)} className="rounded-full bg-pink-50 px-3 py-2 text-sm text-pink-700 hover:bg-pink-100">{prompt}</button>)}</div>
        <form onSubmit={saveEntry} className="grid gap-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Entry title" className="rounded-lg border p-3" />
          <textarea required rows="5" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write what is on your mind..." className="resize-y rounded-lg border p-3" />
          <div className="flex flex-wrap items-center gap-3"><label className="text-sm font-medium">Mood <select value={mood} onChange={(e) => setMood(e.target.value)} className="ml-2 rounded-lg border p-2">{["Very happy", "Happy", "Neutral", "Sad", "Very sad"].map((item) => <option key={item}>{item}</option>)}</select></label></div>
          <fieldset><legend className="mb-2 text-sm font-medium">Optional: what was part of your day?</legend><div className="flex flex-wrap gap-2">{FACTORS.map((factor) => <label key={factor} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${factors.includes(factor) ? "border-pink-500 bg-pink-50 text-pink-700" : "border-gray-200"}`}><input type="checkbox" className="sr-only" checked={factors.includes(factor)} onChange={() => setFactors((old) => old.includes(factor) ? old.filter((item) => item !== factor) : [...old, factor])} />{factor}</label>)}</div></fieldset>
          <label className="grid gap-2 text-sm font-medium">One small action you might try <span className="font-normal text-gray-500">Optional; you can check back on it later.</span><input value={actionPlan} onChange={(e) => setActionPlan(e.target.value)} placeholder="For example, take a short walk" className="rounded-lg border p-3 font-normal" /></label>
          <button className="w-fit rounded-lg bg-pink-600 px-5 py-2 font-semibold text-white hover:bg-pink-700">Save entry</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error} <Link to="/login" className="underline">Sign in</Link></p>}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">Your entries</h2><p className="text-sm text-gray-500">Search your writing and filter by mood.</p></div><div className="flex flex-wrap gap-2"><button onClick={exportEntries} disabled={!entries.length} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">Export my data</button><button onClick={deleteAll} disabled={!entries.length} className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50">Delete all entries</button></div></div>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search titles, writing, tags, actions..." className="rounded-lg border bg-white p-3" /><select value={moodFilter} onChange={(e) => setMoodFilter(e.target.value)} className="rounded-lg border bg-white p-3"><option>All moods</option>{["Very happy", "Happy", "Neutral", "Sad", "Very sad"].map((item) => <option key={item}>{item}</option>)}</select></div>
        {visibleEntries.length === 0 ? <p className="rounded-xl bg-white/70 p-5 text-gray-600">{entries.length ? "No entries match those filters." : "Your saved entries will appear here."}</p> : <div className="grid gap-4">{visibleEntries.map((entry) => <article key={entry._id} className="rounded-xl bg-white/90 p-5 shadow"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="text-lg font-bold">{entry.title}</h3><p className="text-sm text-gray-500">{new Date(entry.createdAt || entry.date).toLocaleDateString()} · {entry.mood}</p></div><button onClick={() => deleteEntry(entry._id)} className="text-sm text-red-600 hover:underline">Delete</button></div><p className="mt-3 whitespace-pre-wrap">{entry.content}</p>{entry.factors?.length > 0 && <p className="mt-3 text-sm text-purple-700">Tags: {entry.factors.join(", ")}</p>}{entry.actionPlan && <div className="mt-4 rounded-lg bg-pink-50 p-3"><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={Boolean(entry.followUp?.completed)} onChange={(e) => updateFollowUp(entry, e.target.checked)} className="mt-1" /><span><strong>Small action:</strong> {entry.actionPlan}<span className="block text-gray-600">{entry.followUp?.completed ? "Marked as done" : "Check in when you are ready"}</span></span></label><form onSubmit={(event) => saveFollowUpReflection(event, entry)} className="mt-3 flex flex-wrap gap-2"><input name="reflection" defaultValue={entry.followUp?.reflection || ""} placeholder="How did it feel? (optional)" className="min-w-0 flex-1 rounded-lg border bg-white p-2 text-sm" /><button className="rounded-lg border border-pink-300 px-3 py-2 text-sm text-pink-700">Save follow-up</button></form></div>}</article>)}</div>}
        <p className="mt-4 text-xs text-gray-500">Your entries are private to your account. Export downloads a JSON copy to this device; delete actions permanently remove saved entries.</p>
      </section>
    </main>
  );
}
