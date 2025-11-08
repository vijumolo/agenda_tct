import React, { useState, useMemo } from 'react';
import { Event, EventType } from './types';
import EventForm from './components/EventForm';
import Calendar from './components/Calendar';
import MonthSelector from './components/MonthSelector';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([
    {
      id: '1',
      name: 'Clásica de Montaña',
      type: EventType.MTB,
      organizer: 'Ana Gómez',
      phone: '3101234567',
      date: new Date(new Date().getFullYear(), new Date().getMonth(), 8),
      location: 'Vereda El Pino',
      participants: 150,
      cost: 5000000,
      advancePayment: 2500000,
      isConfirmed: true,
    },
    {
      id: '2',
      name: 'Media Maratón Ciudad',
      type: EventType.RUNNING,
      organizer: 'Carlos Ruiz',
      phone: '3209876543',
      date: new Date(new Date().getFullYear(), new Date().getMonth(), 15),
      location: 'Parque Principal',
      participants: 500,
      cost: 12000000,
      advancePayment: 0,
      isConfirmed: false,
    },
    {
        id: '3',
        name: 'Gran Fondo de los Andes',
        type: EventType.ROAD_CYCLING,
        organizer: 'Ciclismo Pro',
        phone: '3005551234',
        date: new Date(new Date().getFullYear(), new Date().getMonth(), 22),
        location: 'Alto de Letras',
        participants: 300,
        cost: 20000000,
        advancePayment: 15000000,
        isConfirmed: true,
    },
     {
        id: '4',
        name: 'Triatlón del Lago',
        type: EventType.OTHER,
        organizer: 'Deportes Acuáticos',
        phone: '3154448899',
        date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5),
        location: 'Lago Calima',
        participants: 100,
        cost: 8000000,
        advancePayment: 0,
        isConfirmed: false,
    },
  ]);

  const saveEvent = (eventData: Omit<Event, 'isConfirmed'>) => {
    // This is an update
    if ('id' in eventData && eventData.id) {
       const updatedEvent: Event = {
          ...eventData,
          isConfirmed: eventData.advancePayment > 0,
       };
       setEvents(
          events.map(e => e.id === updatedEvent.id ? updatedEvent : e)
          .sort((a,b) => a.date.getTime() - b.date.getTime())
        );
       setEditingEvent(null);
    } else { // This is a new event
      const newEvent: Event = {
        ...eventData,
        id: new Date().toISOString(),
        isConfirmed: eventData.advancePayment > 0,
      };
      setEvents([...events, newEvent].sort((a,b) => a.date.getTime() - b.date.getTime()));
    }
  };

  const deleteEvent = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      setEvents(events.filter(event => event.id !== id));
      if (editingEvent && editingEvent.id === id) {
        setEditingEvent(null);
      }
    }
  };

  const selectEventToEdit = (event: Event) => {
    setEditingEvent(event);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const cancelEdit = () => {
    setEditingEvent(null);
  };
  
  const filteredEvents = useMemo(() => {
    return events.filter(event => 
      event.date.getFullYear() === currentDate.getFullYear() &&
      event.date.getMonth() === currentDate.getMonth()
    );
  }, [events, currentDate]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-amber-500 mb-4 sm:mb-0">
            Agenda de Cronometrajes de TCT Colombia
          </h1>
          <MonthSelector currentDate={currentDate} onDateChange={setCurrentDate} />
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <EventForm 
              onSaveEvent={saveEvent} 
              eventToEdit={editingEvent}
              onCancelEdit={cancelEdit}
            />
          </div>
          <div className="lg:col-span-2">
            <Calendar 
              date={currentDate} 
              events={filteredEvents}
              onEdit={selectEventToEdit}
              onDelete={deleteEvent}
            />
          </div>
        </div>
      </main>
      
      <footer className="text-center py-4 text-slate-500 text-sm">
        <p>Hecho con ❤️ para los entusiastas del deporte.</p>
      </footer>
    </div>
  );
};

export default App;