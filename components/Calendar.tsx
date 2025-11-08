import React from 'react';
import { Event } from '../types';
import EventCard from './EventCard';

interface CalendarProps {
  date: Date;
  events: Event[];
  onEdit: (event: Event) => void;
  onDelete: (id: string) => void;
}

const Calendar: React.FC<CalendarProps> = ({ date, events, onEdit, onDelete }) => {
  const year = date.getFullYear();
  const month = date.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const getEventsForDay = (day: number) => {
    return events
      .filter(event => event.date.getDate() === day)
      .sort((a, b) => (a.isConfirmed === b.isConfirmed) ? 0 : a.isConfirmed ? -1 : 1);
  };
  
  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="border-r border-b border-slate-200"></div>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dayEvents = getEventsForDay(day);
    const isToday = new Date().getFullYear() === year && new Date().getMonth() === month && new Date().getDate() === day;

    calendarDays.push(
      <div key={day} className="border-r border-b border-slate-200 p-2 flex flex-col min-h-[120px] bg-white">
        <div className={`font-semibold text-sm mb-2 text-right ${isToday ? 'bg-amber-400 text-amber-900 rounded-full w-7 h-7 flex items-center justify-center' : 'text-slate-500'}`}>
          {day}
        </div>
        <div className="flex-grow space-y-2 overflow-y-auto custom-scrollbar">
          {dayEvents.map(event => (
            <EventCard 
              key={event.id} 
              event={event}
              onEdit={onEdit}
              onDelete={onDelete} 
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-7 text-center font-bold text-slate-600 border-b border-slate-200">
            {daysOfWeek.map(day => (
            <div key={day} className="p-3 bg-slate-100 border-r border-slate-200 last:border-r-0">{day}</div>
            ))}
        </div>
        <div className="grid grid-cols-7">
            {calendarDays}
        </div>
    </div>
  );
};

export default Calendar;