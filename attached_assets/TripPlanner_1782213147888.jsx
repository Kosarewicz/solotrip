import { useState } from "react";

const DAYS = [
  {
    id: 1,
    date: "Mon, 20 May",
    label: "Arrival Day",
    events: [
      {
        id: "e1",
        time: "14:30",
        type: "flight",
        title: "Land at Narita (NRT)",
        note: "Terminal 2 · Gate 45",
        status: "confirmed",
      },
      {
        id: "e2",
        time: "16:00",
        type: "transport",
        title: "Narita Express → Shinjuku",
        note: "~90 min · ¥3,070",
        status: "confirmed",
      },
      {
        id: "e3",
        time: "18:00",
        type: "accommodation",
        title: "Check-in · Shinjuku Granbell",
        note: "Confirmation: SGB-20849",
        status: "confirmed",
      },
      {
        id: "e4",
        time: "19:30",
        type: "food",
        title: "Dinner · Ichiran Ramen",
        note: "Solo booth · cash only",
        status: "idea",
      },
    ],
  },
  {
    id: 2,
    date: "Tue, 21 May",
    label: "Shibuya & Harajuku",
    events: [
      {
        id: "e5",
        time: "09:00",
        type: "explore",
        title: "Meiji Shrine",
        note: "Free entry · arrive early",
        status: "planned",
      },
      {
        id: "e6",
        time: "11:30",
        type: "food",
        title: "Brunch · Omotesando",
        note: "Eggs 'n Things or similar",
        status: "idea",
      },
      {
        id: "e7",
        time: "14:00",
        type: "explore",
        title: "Shibuya Crossing",
        note: "Best viewed from Mag's Park",
        status: "planned",
      },
      {
        id: "e8",
        time: "20:00",
        type: "explore",
        title: "Shinjuku at night",
        note: "Golden Gai for drinks",
        status: "idea",
      },
    ],
  },
  {
    id: 3,
    date: "Wed, 22 May",
    label: "Asakusa & East Tokyo",
    events: [
      {
        id: "e9",
        time: "08:00",
        type: "explore",
        title: "Senso-ji Temple",
        note: "Arrive before crowds",
        status: "planned",
      },
      {
        id: "e10",
        time: "11:00",
        type: "explore",
        title: "Nakamise Shopping Street",
        note: "Souvenirs & snacks",
        status: "idea",
      },
      {
        id: "e11",
        time: "14:00",
        type: "explore",
        title: "teamLab Planets",
        note: "Ticket booked · ¥3,200",
        status: "confirmed",
      },
    ],
  },
];

const TYPE_CONFIG = {
  flight: { emoji: "✈️", label: "Flight", color: "bg-[#e8f0fb] text-[#3a6ab3]" },
  transport: { emoji: "🚆", label: "Transport", color: "bg-[#f0ece7] text-[#6b5e4e]" },
  accommodation: { emoji: "🏨", label: "Stay", color: "bg-[#edf5ee] text-[#3a7a45]" },
  food: { emoji: "🍜", label: "Food", color: "bg-[#fdf3e7] text-[#9b6320]" },
  explore: { emoji: "📍", label: "Explore", color: "bg-[#f5eef8] text-[#7b4fa6]" },
};

const STATUS_CONFIG = {
  confirmed: { label: "Confirmed", dot: "bg-[#4caf50]" },
  planned: { label: "Planned", dot: "bg-[#2196f3]" },
  idea: { label: "Idea", dot: "bg-[#bbb5ad]" },
};

export default function TripPlanner() {
  const [selectedDay, setSelectedDay] = useState(DAYS[0].id);
  const [expandedEvent, setExpandedEvent] = useState(null);
  const [filter, setFilter] = useState("all");

  const activeDay = DAYS.find((d) => d.id === selectedDay);
  const filteredEvents =
    filter === "all"
      ? activeDay.events
      : activeDay.events.filter((e) => e.status === filter);

  return (
    <div className="min-h-screen bg-[#f5f3ef] text-[#1f1f1f] flex font-sans">
      {/* Sidebar */}
      <aside className="w-[260px] border-r border-[#ddd7cf] bg-[#f7f5f2] p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="mb-10">
            <div className="text-2xl mb-2">🐰</div>
            <h1 className="text-xl font-bold tracking-tight">SOLO TRAVEL HUB</h1>
            <p className="text-sm text-[#6f6a63] mt-1">your journey. organized.</p>
          </div>
          <nav className="space-y-1">
            {["Dashboard", "Current Trip", "Trip Planner", "Budget Hub", "Packing Hub", "Flights", "Transport", "Accommodation", "Food & Places", "Emergency", "Archive"].map((item) => (
              <div
                key={item}
                className={`px-4 py-3 rounded-2xl cursor-pointer text-sm font-medium transition ${
                  item === "Trip Planner"
                    ? "bg-white shadow-sm text-[#1f1f1f]"
                    : "hover:bg-white text-[#5c5650]"
                }`}
              >
                {item}
              </div>
            ))}
          </nav>
        </div>
        <div className="border border-[#ddd7cf] rounded-3xl p-5 bg-white">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-3">Reminder</p>
          <p className="text-sm leading-6 text-[#4f4a44]">
            You don't need to have everything planned. Just the important things.
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-2">Tokyo, Japan · 20 May – 2 Jun 2026</p>
            <h1 className="text-4xl font-bold tracking-tight">Trip Planner</h1>
            <p className="text-[#6f6a63] mt-2">Plan your days. Keep it flexible.</p>
          </div>
          <button className="bg-[#1f1f1f] text-white text-sm px-5 py-2.5 rounded-2xl hover:bg-[#333] transition">
            + Add Day
          </button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Day List — left column */}
          <div className="col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-4 px-1">Days</p>
            {DAYS.map((day) => (
              <button
                key={day.id}
                onClick={() => setSelectedDay(day.id)}
                className={`w-full text-left px-4 py-4 rounded-2xl border transition ${
                  selectedDay === day.id
                    ? "bg-white border-[#ccc5bb] shadow-sm"
                    : "bg-transparent border-transparent hover:bg-white hover:border-[#ddd7cf]"
                }`}
              >
                <p className="text-xs text-[#8a847c] mb-1">{day.date}</p>
                <p className="text-sm font-semibold">{day.label}</p>
                <p className="text-xs text-[#9e9890] mt-1.5">{day.events.length} events</p>
              </button>
            ))}
            <button className="w-full text-left px-4 py-3 rounded-2xl border border-dashed border-[#ccc5bb] text-sm text-[#8a847c] hover:border-[#aaa49b] transition">
              + Add day
            </button>
          </div>

          {/* Day Detail — right column */}
          <div className="col-span-9 space-y-4">
            {/* Day header */}
            <div className="bg-white border border-[#ddd7cf] rounded-3xl p-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-1">{activeDay.date}</p>
                <h2 className="text-2xl font-bold">{activeDay.label}</h2>
              </div>
              {/* Filter pills */}
              <div className="flex gap-2">
                {["all", "confirmed", "planned", "idea"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition capitalize ${
                      filter === f
                        ? "bg-[#1f1f1f] text-white border-[#1f1f1f]"
                        : "border-[#ddd7cf] text-[#6f6a63] hover:border-[#aaa49b]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-3">
              {filteredEvents.map((event, idx) => {
                const type = TYPE_CONFIG[event.type];
                const status = STATUS_CONFIG[event.status];
                const isExpanded = expandedEvent === event.id;

                return (
                  <div
                    key={event.id}
                    className="relative"
                  >
                    {/* Connector line */}
                    {idx < filteredEvents.length - 1 && (
                      <div className="absolute left-[39px] top-[64px] w-px h-6 bg-[#ddd7cf] z-0" />
                    )}

                    <div
                      onClick={() => setExpandedEvent(isExpanded ? null : event.id)}
                      className="bg-white border border-[#ddd7cf] rounded-2xl p-5 flex items-start gap-4 cursor-pointer hover:border-[#bbb5ad] transition relative z-10"
                    >
                      {/* Type icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${type.color.split(" ")[0]}`}>
                        {type.emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-xs text-[#8a847c] font-mono">{event.time}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${type.color}`}>
                                {type.label}
                              </span>
                            </div>
                            <p className="text-sm font-semibold">{event.title}</p>
                            <p className="text-xs text-[#8a847c] mt-0.5">{event.note}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                            <span className="text-xs text-[#8a847c]">{status.label}</span>
                          </div>
                        </div>

                        {/* Expanded actions */}
                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-[#f0ece7] flex gap-3">
                            <button className="text-xs px-3 py-1.5 rounded-xl bg-[#f5f3ef] hover:bg-[#ece9e4] transition text-[#4f4a44]">
                              ✏️ Edit
                            </button>
                            <button className="text-xs px-3 py-1.5 rounded-xl bg-[#f5f3ef] hover:bg-[#ece9e4] transition text-[#4f4a44]">
                              📎 Add note
                            </button>
                            <button className="text-xs px-3 py-1.5 rounded-xl bg-[#f5f3ef] hover:bg-[#ece9e4] transition text-[#4f4a44]">
                              🔁 Change status
                            </button>
                            <button className="text-xs px-3 py-1.5 rounded-xl bg-[#fdf0f0] hover:bg-[#f5e0e0] transition text-[#b34a4a] ml-auto">
                              🗑 Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Add event */}
              <button className="w-full py-4 rounded-2xl border border-dashed border-[#ccc5bb] text-sm text-[#8a847c] hover:border-[#aaa49b] hover:bg-white transition">
                + Add event to this day
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
