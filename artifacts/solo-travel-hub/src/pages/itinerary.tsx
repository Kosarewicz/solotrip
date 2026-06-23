import { useState } from "react";
import { useParams } from "wouter";
import {
  useListItineraryDays,
  useListItineraryEvents,
  useCreateItineraryDay,
  useDeleteItineraryDay,
  useCreateItineraryEvent,
  useUpdateItineraryEvent,
  useDeleteItineraryEvent,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useListTrips } from "@workspace/api-client-react";

const TYPE_CONFIG = {
  flight:        { emoji: "✈️", label: "Flight",        color: "bg-[#e8f0fb] text-[#3a6ab3]" },
  transport:     { emoji: "🚆", label: "Transport",     color: "bg-[#f0ece7] text-[#6b5e4e]" },
  accommodation: { emoji: "🏨", label: "Stay",          color: "bg-[#edf5ee] text-[#3a7a45]" },
  food:          { emoji: "🍜", label: "Food",          color: "bg-[#fdf3e7] text-[#9b6320]" },
  explore:       { emoji: "📍", label: "Explore",       color: "bg-[#f5eef8] text-[#7b4fa6]" },
} as const;

const STATUS_CONFIG = {
  confirmed: { label: "Confirmed", dot: "bg-emerald-500" },
  planned:   { label: "Planned",   dot: "bg-blue-400" },
  idea:      { label: "Idea",      dot: "bg-[#bbb5ad]" },
} as const;

type EventType = keyof typeof TYPE_CONFIG;
type EventStatus = keyof typeof STATUS_CONFIG;

interface AddEventForm {
  time: string;
  type: EventType;
  title: string;
  note: string;
  status: EventStatus;
}

function EventsList({ tripId, dayId }: { tripId: number; dayId: number }) {
  const qc = useQueryClient();
  const { data: events = [], queryKey } = useListItineraryEvents(tripId, dayId);
  const updateEvent = useUpdateItineraryEvent();
  const deleteEvent = useDeleteItineraryEvent();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | EventStatus>("all");

  const filtered = filter === "all" ? events : events.filter((e) => e.status === filter);

  const cycleStatus = (id: number, current: string) => {
    const order: EventStatus[] = ["idea", "planned", "confirmed"];
    const next = order[(order.indexOf(current as EventStatus) + 1) % order.length];
    updateEvent.mutate(
      { tripId, dayId, id, data: { status: next } },
      { onSuccess: () => qc.invalidateQueries({ queryKey }) }
    );
  };

  const remove = (id: number) => {
    deleteEvent.mutate(
      { tripId, dayId, id },
      { onSuccess: () => qc.invalidateQueries({ queryKey }) }
    );
  };

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "confirmed", "planned", "idea"] as const).map((f) => (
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

      {/* Timeline */}
      {filtered.length === 0 && (
        <p className="text-sm text-[#8a847c] py-6 text-center">
          No events yet — add one below.
        </p>
      )}
      {filtered.map((event, idx) => {
        const type = TYPE_CONFIG[event.type as EventType] ?? TYPE_CONFIG.explore;
        const status = STATUS_CONFIG[event.status as EventStatus] ?? STATUS_CONFIG.planned;
        const isExpanded = expandedId === event.id;

        return (
          <div key={event.id} className="relative">
            {idx < filtered.length - 1 && (
              <div className="absolute left-[39px] top-[64px] w-px h-6 bg-[#ddd7cf] z-0" />
            )}
            <div
              onClick={() => setExpandedId(isExpanded ? null : event.id)}
              className="bg-white border border-[#ddd7cf] rounded-2xl p-5 flex items-start gap-4 cursor-pointer hover:border-[#bbb5ad] transition relative z-10"
            >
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
                    {event.note && (
                      <p className="text-xs text-[#8a847c] mt-0.5">{event.note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                    <span className="text-xs text-[#8a847c]">{status.label}</span>
                  </div>
                </div>
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-[#f0ece7] flex gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => cycleStatus(event.id, event.status)}
                      className="text-xs px-3 py-1.5 rounded-xl bg-[#f5f3ef] hover:bg-[#ece9e4] transition text-[#4f4a44]"
                    >
                      🔁 {status.label} → next
                    </button>
                    <button
                      onClick={() => { remove(event.id); setExpandedId(null); }}
                      className="text-xs px-3 py-1.5 rounded-xl bg-[#fdf0f0] hover:bg-[#f5e0e0] transition text-[#b34a4a] ml-auto"
                    >
                      🗑 Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AddEventForm({ tripId, dayId, onDone }: { tripId: number; dayId: number; onDone: () => void }) {
  const qc = useQueryClient();
  const { data: events = [], queryKey } = useListItineraryEvents(tripId, dayId);
  const createEvent = useCreateItineraryEvent();

  const [form, setForm] = useState<AddEventForm>({
    time: "",
    type: "explore",
    title: "",
    note: "",
    status: "planned",
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.time.trim()) return;
    createEvent.mutate(
      {
        tripId,
        dayId,
        data: {
          time: form.time,
          type: form.type,
          title: form.title.trim(),
          note: form.note.trim() || undefined,
          status: form.status,
          sortOrder: events.length,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey });
          onDone();
        },
      }
    );
  };

  return (
    <form onSubmit={submit} className="bg-white border border-[#ddd7cf] rounded-2xl p-5 space-y-4">
      <p className="text-sm font-semibold text-[#1f1f1f]">Add event</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[#8a847c] mb-1 block">Time</label>
          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
          />
        </div>
        <div>
          <label className="text-xs text-[#8a847c] mb-1 block">Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as EventType })}
            className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
          >
            {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.emoji} {cfg.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-[#8a847c] mb-1 block">Title *</label>
        <input
          type="text"
          placeholder="e.g. Senso-ji Temple"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
          required
        />
      </div>
      <div>
        <label className="text-xs text-[#8a847c] mb-1 block">Note</label>
        <input
          type="text"
          placeholder="e.g. Free entry · arrive early"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
        />
      </div>
      <div>
        <label className="text-xs text-[#8a847c] mb-1 block">Status</label>
        <div className="flex gap-2">
          {(["idea", "planned", "confirmed"] as EventStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setForm({ ...form, status: s })}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition capitalize ${
                form.status === s
                  ? "bg-[#1f1f1f] text-white border-[#1f1f1f]"
                  : "border-[#ddd7cf] text-[#6f6a63] hover:border-[#aaa49b]"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[s].dot}`} />
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={createEvent.isPending}
          className="bg-[#1f1f1f] text-white text-sm px-4 py-2 rounded-xl hover:bg-[#333] transition disabled:opacity-60"
        >
          {createEvent.isPending ? "Adding…" : "Add event"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="text-sm px-4 py-2 rounded-xl border border-[#ddd7cf] text-[#6f6a63] hover:bg-[#f5f3ef] transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddDayForm({ tripId, sortOrder, onDone }: { tripId: number; sortOrder: number; onDone: () => void }) {
  const qc = useQueryClient();
  const createDay = useCreateItineraryDay();
  const [date, setDate] = useState("");
  const [label, setLabel] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date.trim() || !label.trim()) return;
    createDay.mutate(
      { tripId, data: { date: date.trim(), label: label.trim(), sortOrder } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: [`/api/trips/${tripId}/itinerary-days`] });
          onDone();
        },
      }
    );
  };

  return (
    <form onSubmit={submit} className="bg-white border border-[#ddd7cf] rounded-2xl p-4 space-y-3">
      <p className="text-xs font-semibold text-[#1f1f1f]">New day</p>
      <input
        type="text"
        placeholder="e.g. Mon, 26 May"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
        required
      />
      <input
        type="text"
        placeholder="e.g. Kyoto Day Trip"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        className="w-full border border-[#ddd7cf] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#aaa49b]"
        required
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={createDay.isPending}
          className="bg-[#1f1f1f] text-white text-xs px-3 py-1.5 rounded-xl hover:bg-[#333] transition disabled:opacity-60"
        >
          {createDay.isPending ? "Adding…" : "Add"}
        </button>
        <button type="button" onClick={onDone} className="text-xs px-3 py-1.5 rounded-xl border border-[#ddd7cf] text-[#6f6a63] hover:bg-[#f5f3ef] transition">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Itinerary() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id ?? "0");

  const { data: trips = [] } = useListTrips();
  const { data: days = [], queryKey: daysQueryKey } = useListItineraryDays(tripId);
  const qc = useQueryClient();
  const deleteDay = useDeleteItineraryDay();

  const trip = trips.find((t) => t.id === tripId);

  const [selectedDayId, setSelectedDayId] = useState<number | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showAddDay, setShowAddDay] = useState(false);

  const activeDayId = selectedDayId ?? days[0]?.id ?? null;
  const activeDay = days.find((d) => d.id === activeDayId);

  const removeDay = (dayId: number) => {
    deleteDay.mutate(
      { tripId, dayId },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: daysQueryKey });
          if (selectedDayId === dayId) setSelectedDayId(null);
        },
      }
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          {trip && (
            <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-2">
              {trip.destination}{trip.country ? `, ${trip.country}` : ""} · {trip.startDate?.slice(0, 10)} – {trip.endDate?.slice(0, 10)}
            </p>
          )}
          <h1 className="text-4xl font-bold tracking-tight">Trip Planner</h1>
          <p className="text-[#6f6a63] mt-2">Plan your days. Keep it flexible.</p>
        </div>
      </div>

      {days.length === 0 ? (
        <div className="text-center py-20 text-[#8a847c]">
          <p className="text-lg mb-4">No days planned yet.</p>
          <button
            onClick={() => setShowAddDay(true)}
            className="bg-[#1f1f1f] text-white text-sm px-5 py-2.5 rounded-2xl hover:bg-[#333] transition"
          >
            + Add first day
          </button>
          {showAddDay && (
            <div className="mt-4 max-w-xs mx-auto">
              <AddDayForm tripId={tripId} sortOrder={0} onDone={() => setShowAddDay(false)} />
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-6">
          {/* Day list */}
          <div className="col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-4 px-1">Days</p>
            {days.map((day) => (
              <div key={day.id} className="group relative">
                <button
                  onClick={() => { setSelectedDayId(day.id); setShowAddEvent(false); }}
                  className={`w-full text-left px-4 py-4 rounded-2xl border transition ${
                    activeDayId === day.id
                      ? "bg-white border-[#ccc5bb] shadow-sm"
                      : "bg-transparent border-transparent hover:bg-white hover:border-[#ddd7cf]"
                  }`}
                >
                  <p className="text-xs text-[#8a847c] mb-1">{day.date}</p>
                  <p className="text-sm font-semibold">{day.label}</p>
                </button>
                <button
                  onClick={() => removeDay(day.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-[#b34a4a] text-xs p-1 rounded hover:bg-[#fdf0f0] transition"
                  title="Delete day"
                >
                  ✕
                </button>
              </div>
            ))}

            {showAddDay ? (
              <AddDayForm tripId={tripId} sortOrder={days.length} onDone={() => setShowAddDay(false)} />
            ) : (
              <button
                onClick={() => setShowAddDay(true)}
                className="w-full text-left px-4 py-3 rounded-2xl border border-dashed border-[#ccc5bb] text-sm text-[#8a847c] hover:border-[#aaa49b] transition"
              >
                + Add day
              </button>
            )}
          </div>

          {/* Day detail */}
          {activeDay && activeDayId !== null && (
            <div className="col-span-9 space-y-4">
              {/* Day header */}
              <div className="bg-white border border-[#ddd7cf] rounded-3xl p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-1">{activeDay.date}</p>
                  <h2 className="text-2xl font-bold">{activeDay.label}</h2>
                </div>
                <button
                  onClick={() => setShowAddEvent(true)}
                  className="bg-[#1f1f1f] text-white text-sm px-4 py-2 rounded-xl hover:bg-[#333] transition"
                >
                  + Add event
                </button>
              </div>

              {showAddEvent && (
                <AddEventForm
                  tripId={tripId}
                  dayId={activeDayId}
                  onDone={() => setShowAddEvent(false)}
                />
              )}

              <EventsList tripId={tripId} dayId={activeDayId} />

              {!showAddEvent && (
                <button
                  onClick={() => setShowAddEvent(true)}
                  className="w-full py-4 rounded-2xl border border-dashed border-[#ccc5bb] text-sm text-[#8a847c] hover:border-[#aaa49b] hover:bg-white transition"
                >
                  + Add event to this day
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
