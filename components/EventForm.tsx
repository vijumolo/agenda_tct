import React, { useState, useRef, useEffect } from 'react';
import { Event, EventType } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface EventFormProps {
  onSaveEvent: (event: Omit<Event, 'id' | 'isConfirmed'> & { id?: string }) => void;
  eventToEdit: Event | null;
  onCancelEdit: () => void;
}

const InputField: React.FC<{
    label: string, id: string, type: string, value: string, 
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, 
    placeholder?: string, inputRef?: React.Ref<HTMLInputElement>, error?: string
  }> = ({label, id, error, inputRef, ...props}) => (
  <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input 
          id={id} ref={inputRef}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none sm:text-sm transition-colors ${
              error ? 'border-red-500 text-red-900 placeholder-red-700 focus:ring-red-500 focus:border-red-500' 
                    : 'border-slate-300 placeholder-slate-400 focus:ring-violet-500 focus:border-violet-500'}`}
          aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error && <p id={`${id}-error`} className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

const EventForm: React.FC<EventFormProps> = ({ onSaveEvent, eventToEdit, onCancelEdit }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<EventType>(EventType.ROAD_CYCLING);
  const [organizer, setOrganizer] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [participants, setParticipants] = useState('');
  const [cost, setCost] = useState('');
  const [advancePayment, setAdvancePayment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // AI states
  const [naturalInput, setNaturalInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsingError, setParsingError] = useState<string | null>(null);

  // AI Edit states
  const [quickEditInput, setQuickEditInput] = useState('');
  const [isApplyingAiEdit, setIsApplyingAiEdit] = useState(false);
  const [aiEditError, setAiEditError] = useState<string | null>(null);


  const nameInputRef = useRef<HTMLInputElement>(null);
  const isEditMode = !!eventToEdit;

  const resetForm = () => {
    setName('');
    setType(EventType.ROAD_CYCLING);
    setOrganizer('');
    setPhone('');
    setDate('');
    setLocation('');
    setParticipants('');
    setCost('');
    setAdvancePayment('');
    setNaturalInput('');
    setErrors({});
    setQuickEditInput('');
    setAiEditError(null);
    nameInputRef.current?.focus();
  };

  useEffect(() => {
    if (eventToEdit) {
      setName(eventToEdit.name);
      setType(eventToEdit.type);
      setOrganizer(eventToEdit.organizer);
      setPhone(eventToEdit.phone);
      const eventDate = new Date(eventToEdit.date);
      const formattedDate = eventDate.toISOString().split('T')[0];
      setDate(formattedDate);
      setLocation(eventToEdit.location);
      setParticipants(String(eventToEdit.participants));
      setCost(String(eventToEdit.cost));
      setAdvancePayment(String(eventToEdit.advancePayment));
      setErrors({});
      setQuickEditInput('');
      setAiEditError(null);
      nameInputRef.current?.focus();
    } else {
      resetForm();
    }
  }, [eventToEdit]);
  
  const populateFormWithData = (data: any) => {
      if (data.name) setName(data.name);
      if (data.type && Object.values(EventType).includes(data.type as EventType)) setType(data.type as EventType);
      if (data.organizer) setOrganizer(data.organizer);
      if (data.phone) setPhone(data.phone);
      if (data.date) setDate(data.date);
      if (data.location) setLocation(data.location);
      if (data.participants != null) setParticipants(String(data.participants));
      if (data.cost != null) setCost(String(data.cost));
      if (data.advancePayment != null) setAdvancePayment(String(data.advancePayment));
  };
  
  const getSchema = () => ({
      type: Type.OBJECT,
      properties: {
          name: { type: Type.STRING, description: "Nombre del evento." },
          type: { type: Type.STRING, description: `Tipo de evento. Debe ser uno de: ${Object.values(EventType).join(', ')}.` },
          organizer: { type: Type.STRING, description: "Nombre del responsable o organizador." },
          phone: { type: Type.STRING, description: "Número de celular de 10 dígitos del responsable, solo números sin espacios ni guiones." },
          date: { type: Type.STRING, description: "Fecha del evento en formato YYYY-MM-DD. Interpreta fechas relativas como 'próximo lunes' o 'en dos semanas'. La fecha de hoy es " + new Date().toISOString().split('T')[0] + "." },
          location: { type: Type.STRING, description: "Lugar o sitio donde se realizará el evento." },
          participants: { type: Type.NUMBER, description: "Número estimado de deportistas o participantes." },
          cost: { type: Type.NUMBER, description: "Costo total del evento en pesos colombianos, solo el número sin comas, puntos ni símbolos." },
          advancePayment: { type: Type.NUMBER, description: "Anticipo pagado para el evento en pesos colombianos, solo el número. Si no se menciona, es 0." },
      },
      required: ["name", "type", "organizer", "phone", "date", "location", "participants", "cost"]
  });

  const handleParseAndFill = async () => {
    if (!naturalInput.trim()) {
      setParsingError("Por favor, describe el evento primero.");
      return;
    }
    setIsParsing(true);
    setParsingError(null);
    setErrors({});

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Actúa como un asistente para agendar eventos. Analiza la siguiente descripción de un evento deportivo y extrae la información en formato JSON. Si algún dato requerido no está presente, intenta deducirlo. Descripción: "${naturalInput}"`,
          config: {
              responseMimeType: "application/json",
              responseSchema: getSchema(),
          },
      });
      const resultText = response.text.trim();
      const parsedData = JSON.parse(resultText);
      populateFormWithData(parsedData);
    } catch (error) {
      console.error("Error parsing event data:", error);
      setParsingError("No se pudo analizar la descripción. Intenta ser más específico o llena el formulario manualmente.");
    } finally {
      setIsParsing(false);
    }
  };
  
  const handleApplyAiEdit = async () => {
    if (!quickEditInput.trim() || !eventToEdit) {
      setAiEditError("Por favor, escribe el cambio que quieres realizar.");
      return;
    }
    setIsApplyingAiEdit(true);
    setAiEditError(null);
    setErrors({});

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const currentEventContext = JSON.stringify({
            name: eventToEdit.name,
            type: eventToEdit.type,
            organizer: eventToEdit.organizer,
            phone: eventToEdit.phone,
            date: eventToEdit.date.toISOString().split('T')[0],
            location: eventToEdit.location,
            participants: eventToEdit.participants,
            cost: eventToEdit.cost,
            advancePayment: eventToEdit.advancePayment,
        });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Eres un asistente inteligente. Un usuario quiere modificar un evento. Aplica el cambio solicitado al evento actual y devuelve el objeto JSON completo con los datos actualizados.
            Evento Actual: ${currentEventContext}
            Cambio Solicitado: "${quickEditInput}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: getSchema(),
            },
        });

        const resultText = response.text.trim();
        const parsedData = JSON.parse(resultText);
        populateFormWithData(parsedData);
        setQuickEditInput(''); // Clear input on success
    } catch (error) {
        console.error("Error applying AI edit:", error);
        setAiEditError("No se pudo aplicar el cambio. Intenta ser más específico o edita los campos manualmente.");
    } finally {
        setIsApplyingAiEdit(false);
    }
};


  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'El nombre del evento es requerido.';
    if (!organizer.trim()) newErrors.organizer = 'El nombre del responsable es requerido.';
    if (!phone.trim()) {
        newErrors.phone = 'El celular es requerido.';
    } else if (!/^\d{10}$/.test(phone)) {
        newErrors.phone = 'El celular debe ser un número válido de 10 dígitos.';
    }
    if (!date) newErrors.date = 'La fecha del evento es requerida.';
    if (!location.trim()) newErrors.location = 'El sitio del evento es requerido.';
    if (!participants) newErrors.participants = 'El número de deportistas es requerido.';
    else if (parseInt(participants, 10) <= 0) newErrors.participants = 'Debe haber al menos un deportista.';
    if (!cost) newErrors.cost = 'El valor del evento es requerido.';
    else if (parseFloat(cost) < 0) newErrors.cost = 'El valor no puede ser negativo.';
    const costValue = parseFloat(cost);
    const advancePaymentValue = parseFloat(advancePayment || '0');
    if (advancePayment && advancePaymentValue < 0) newErrors.advancePayment = 'El anticipo no puede ser negativo.';
    else if (advancePayment && cost && advancePaymentValue > costValue) newErrors.advancePayment = 'El anticipo no puede ser mayor al costo total.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSaveEvent({
      id: eventToEdit ? eventToEdit.id : undefined,
      name, type, organizer, phone,
      date: new Date(`${date}T00:00:00`),
      location,
      participants: parseInt(participants, 10),
      cost: parseFloat(cost),
      advancePayment: parseFloat(advancePayment || '0'),
    });
    if (!isEditMode) resetForm();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-slate-800">
        {isEditMode ? 'Editar Evento' : 'Agregar Nuevo Evento'}
      </h2>
      
      {isEditMode && (
         <div className="mb-6 p-4 border border-violet-200 rounded-lg bg-violet-50">
            <label htmlFor="quick-edit-input" className="block text-sm font-medium text-slate-700 mb-2">
              🪄 Edición Rápida con IA:
            </label>
            <textarea
              id="quick-edit-input"
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm placeholder-slate-400"
              placeholder="Ej: Cambia la fecha al próximo domingo, el costo ahora es 6M..."
              value={quickEditInput}
              onChange={e => setQuickEditInput(e.target.value)}
              disabled={isApplyingAiEdit}
            />
            <button
              type="button"
              onClick={handleApplyAiEdit}
              disabled={isApplyingAiEdit || !quickEditInput}
              className="mt-2 w-full flex justify-center items-center bg-violet-600 text-white font-bold py-2 px-4 rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-colors duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {isApplyingAiEdit ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Aplicando...
                </>
              ) : 'Aplicar Cambio con IA'}
            </button>
            {aiEditError && <p className="mt-2 text-xs text-red-600">{aiEditError}</p>}
          </div>
      )}

      {!isEditMode && (
        <>
          <div className="mb-6 p-4 border border-violet-200 rounded-lg bg-violet-50">
            <label htmlFor="natural-input" className="block text-sm font-medium text-slate-700 mb-2">
              ✨ Describe el evento y la IA llenará el formulario por ti:
            </label>
            <textarea id="natural-input" rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm placeholder-slate-400"
              placeholder="Ej: Carrera de Running '10k por la vida' el 25 de diciembre en el Parque Simón Bolívar, organizada por Juan Pérez (cel: 3001112233). Costo 2 millones, 200 atletas."
              value={naturalInput} onChange={e => setNaturalInput(e.target.value)} disabled={isParsing} />
            <button type="button" onClick={handleParseAndFill} disabled={isParsing || !naturalInput}
              className="mt-2 w-full flex justify-center items-center bg-amber-500 text-white font-bold py-2 px-4 rounded-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed">
              {isParsing ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Analizando...</>) 
              : 'Analizar y Llenar Formulario'}
            </button>
            {parsingError && <p className="mt-2 text-xs text-red-600">{parsingError}</p>}
          </div>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-slate-300" /></div>
            <div className="relative flex justify-center"><span className="bg-white px-2 text-sm text-slate-500">O llena los campos manualmente</span></div>
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField label="Nombre del Evento" id="name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Clásica de la Montaña" inputRef={nameInputRef} error={errors.name}/>
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">Tipo de Evento</label>
          <select id="type" value={type} onChange={e => setType(e.target.value as EventType)} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm" required>
            {Object.values(EventType).map(typeValue => (<option key={typeValue} value={typeValue}>{typeValue}</option>))}
          </select>
        </div>
        <InputField label="Responsable" id="organizer" type="text" value={organizer} onChange={e => setOrganizer(e.target.value)} placeholder="Ej: Ana Gómez" error={errors.organizer} />
        <InputField label="Celular del Responsable" id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Ej: 3101234567" error={errors.phone} />
        <InputField label="Fecha del Evento" id="date" type="date" value={date} onChange={e => setDate(e.target.value)} error={errors.date} />
        <InputField label="Sitio del Evento" id="location" type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Ej: Vereda El Pino" error={errors.location} />
        <InputField label="Número de Deportistas Esperado" id="participants" type="number" value={participants} onChange={e => setParticipants(e.target.value)} placeholder="Ej: 150" error={errors.participants} />
        <InputField label="Valor del Evento" id="cost" type="number" value={cost} onChange={e => setCost(e.target.value)} placeholder="Ej: 5000000" error={errors.cost} />
        <InputField label="Anticipo (Opcional)" id="advancePayment" type="number" value={advancePayment} onChange={e => setAdvancePayment(e.target.value)} placeholder="Ej: 2500000" error={errors.advancePayment} />
        <div className="flex items-center space-x-2 pt-2">
            <button type="submit" className="w-full bg-violet-600 text-white font-bold py-2 px-4 rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-colors duration-300">
                {isEditMode ? 'Actualizar Evento' : 'Guardar Evento'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onCancelEdit} className="w-full bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-md hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-colors duration-300">
                    Cancelar
                </button>
            )}
        </div>
      </form>
    </div>
  );
};

export default EventForm;