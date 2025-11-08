import React, { useState } from 'react';
import { Event, EventType } from '../types';

interface EventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: (id: string) => void;
}

const EventTypePill: React.FC<{ type: EventType }> = ({ type }) => {
    const typeColors: Record<EventType, string> = {
        [EventType.ROAD_CYCLING]: 'bg-violet-100 text-violet-800',
        [EventType.MTB]: 'bg-amber-100 text-amber-800',
        [EventType.RUNNING]: 'bg-yellow-100 text-yellow-800',
        [EventType.OTHER]: 'bg-gray-100 text-gray-800',
    };

    return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${typeColors[type]}`}>
            {type}
        </span>
    );
};


const EventCard: React.FC<EventCardProps> = ({ event, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const confirmedClass = event.isConfirmed 
    ? 'border-l-4 border-amber-500 bg-amber-100' 
    : 'border-l-4 border-slate-400 bg-slate-100';

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(event);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(event.id);
  };

  return (
    <div
      className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer ${confirmedClass}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex flex-col">
        <p className="font-bold text-sm text-slate-700 truncate">{event.name}</p>
        <EventTypePill type={event.type} />
      </div>
      {isExpanded && (
        <div className="mt-3 pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
          <p><strong>Responsable:</strong> {event.organizer}</p>
          <p><strong>Celular:</strong> {event.phone}</p>
          <p><strong>Lugar:</strong> {event.location}</p>
          <p><strong>Participantes:</strong> {event.participants}</p>
          <p><strong>Costo:</strong> {formatCurrency(event.cost)}</p>
          <p><strong>Anticipo:</strong> <span className={event.isConfirmed ? 'font-bold text-amber-700' : 'text-slate-600'}>{formatCurrency(event.advancePayment)}</span></p>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              onClick={handleEdit}
              className="px-2 py-1 text-xs font-medium text-violet-700 bg-violet-100 rounded-md hover:bg-violet-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500"
            >
              Editar
            </button>
            <button
              onClick={handleDelete}
              className="px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Eliminar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCard;