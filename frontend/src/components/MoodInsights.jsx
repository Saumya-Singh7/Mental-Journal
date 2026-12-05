const MOODS = ["Very sad", "Sad", "Neutral", "Happy", "Very happy"];
const SCORE = Object.fromEntries(MOODS.map((mood, index) => [mood, index + 1]));
const COLORS = ["#64748b", "#3b82f6", "#8b5cf6", "#ec4899", "#f97316"];

function dayKey(date) {
  const day = new Date(date);
  return `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
}

export default function MoodInsights({ entries }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const dayEntries = entries.filter((entry) => dayKey(entry.createdAt || entry.date) === dayKey(date));
    const scores = dayEntries.map((entry) => SCORE[entry.mood]).filter(Boolean);
    return { date, count: dayEntries.length, score: scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null };
  });
  const counts = MOODS.map((mood) => ({ mood, count: entries.filter((entry) => entry.mood === mood).length }));
  const tracked = counts.reduce((sum, item) => sum + item.count, 0);
  const recentScores = days.flatMap((day) => day.score === null ? [] : [day.score]);
  const average = recentScores.length ? recentScores.reduce((sum, score) => sum + score, 0) / recentScores.length : null;
  const mostCommon = [...counts].sort((a, b) => b.count - a.count)[0];
  const points = days.flatMap((day, index) => day.score === null ? [] : [{ x: 24 + index * 52, y: 158 - ((day.score - 1) / 4) * 120, score: day.score, date: day.date }]);
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  let insight = "Add a journal entry and choose a mood to start seeing your personal patterns.";
  if (tracked) {
    const moodText = average >= 3.6 ? "Your recent mood has been mostly positive." : average <= 2.4 ? "Your recent mood has been lower. Writing about what is affecting you may help you reflect." : "Your recent mood has been around the middle of the scale.";
    insight = `${moodText} Your most logged mood overall is ${mostCommon.mood.toLowerCase()} (${mostCommon.count} ${mostCommon.count === 1 ? "entry" : "entries"}).`;
  }

  return (
    <section className="mb-10 grid gap-5 lg:grid-cols-2" aria-label="Mood tracking and personal insights">
      <div className="rounded-2xl bg-white/90 p-6 shadow">
        <div className="mb-4"><h2 className="text-xl font-bold">Mood over the last 7 days</h2><p className="text-sm text-gray-500">Daily average from the moods you recorded</p></div>
        {points.length === 0 ? <div className="flex h-52 items-center justify-center rounded-xl bg-pink-50 px-6 text-center text-sm text-gray-600">Your mood graph will appear here after you save entries with a mood.</div> : <>
          <div className="flex gap-3">
            <div className="flex flex-col justify-between py-4 text-xs text-gray-500"><span>Very happy</span><span>Neutral</span><span>Very sad</span></div>
            <div className="min-w-0 flex-1">
              <svg viewBox="0 0 360 180" role="img" aria-label={`Mood trend for the last seven days, average ${average.toFixed(1)} out of 5`} className="h-52 w-full overflow-visible">
                {[38, 98, 158].map((y) => <line key={y} x1="18" x2="336" y1={y} y2={y} stroke="#e5e7eb" strokeDasharray="4 5" />)}
                {points.length > 1 && <polyline points={line} fill="none" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
                {points.map((point) => <circle key={dayKey(point.date)} cx={point.x} cy={point.y} r="6" fill="#ec4899" stroke="white" strokeWidth="3"><title>{point.date.toLocaleDateString()}: {point.score.toFixed(1)} out of 5</title></circle>)}
                {days.map((day, index) => <text key={day.date.toISOString()} x={24 + index * 52} y="178" textAnchor="middle" fontSize="10" fill="#6b7280">{day.date.toLocaleDateString(undefined, { weekday: "short" })}</text>)}
              </svg>
            </div>
          </div>
          <p className="mt-1 text-sm text-gray-600">{average.toFixed(1)} / 5 average across {recentScores.length} {recentScores.length === 1 ? "day" : "days"} with entries</p>
        </>}
      </div>

      <div className="rounded-2xl bg-white/90 p-6 shadow">
        <h2 className="text-xl font-bold">Personal insights</h2>
        <p className="mb-5 mt-1 text-sm text-gray-500">A simple summary of the moods you chose</p>
        {tracked > 0 && <div className="mb-5 space-y-3">{counts.map((item, index) => <div key={item.mood} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3 text-sm">
          <span>{item.mood}</span><div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full" style={{ width: `${(item.count / tracked) * 100}%`, backgroundColor: COLORS[index] }} /></div><span className="text-right text-gray-500">{item.count}</span>
        </div>)}</div>}
        <div className="rounded-xl bg-purple-50 p-4 text-sm leading-relaxed text-purple-950">{insight}</div>
        <p className="mt-3 text-xs text-gray-500">These summaries reflect only the moods you record; they are not a diagnosis.</p>
      </div>
    </section>
  );
}
