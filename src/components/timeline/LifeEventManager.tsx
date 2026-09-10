import React from 'react';
import { LifeEvent } from '../../types';

interface Props {
  events: LifeEvent[];
  onChange: (events: LifeEvent[]) => void;
}

export default function LifeEventManager({ events, onChange }: Props) {
  const update = (id: string, u: Partial<LifeEvent>) =>
    onChange(events.map((e) => (e.id === id ? { ...e, ...u } : e)));

  const remove = (id: string) => onChange(events.filter((e) => e.id !== id));

  const add = () =>
    onChange([
      ...events,
      {
        id: crypto.randomUUID(),
        emoji: '📌',
        label: 'New Event',
        date: new Date().toISOString().slice(0, 10),
      },
    ]);

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        Life Events
      </div>
      <div className="flex flex-col gap-2">
        {events.map((ev) => (
          <div key={ev.id} className="flex items-center gap-2">
            <input
              type="text"
              value={ev.emoji}
              onChange={(e) => update(ev.id, { emoji: e.target.value })}
              maxLength={4}
              className="w-10 shrink-0 px-1 py-1.5 text-sm text-center border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />
            <input
              type="text"
              value={ev.label}
              onChange={(e) => update(ev.id, { label: e.target.value })}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />
            <input
              type="date"
              value={ev.date}
              onChange={(e) => update(ev.id, { date: e.target.value })}
              className="w-36 shrink-0 px-2 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />
            <button
              type="button"
              onClick={() => remove(ev.id)}
              className="shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
              aria-label={`Remove ${ev.label}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
      >
        + Add Life Event
      </button>
    </div>
  );
}
