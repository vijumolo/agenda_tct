
import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface MonthSelectorProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

const MonthSelector: React.FC<MonthSelectorProps> = ({ currentDate, onDateChange }) => {
  const handlePrevMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long' });
  const year = currentDate.getFullYear();

  return (
    <div className="flex items-center space-x-4">
      <button 
        onClick={handlePrevMonth} 
        className="p-2 rounded-full hover:bg-slate-200 transition-colors duration-200"
        aria-label="Previous month"
      >
        <ChevronLeftIcon className="w-6 h-6 text-slate-600" />
      </button>
      
      <span className="text-lg font-semibold text-slate-700 w-36 text-center capitalize">
        {monthName} {year}
      </span>
      
      <button 
        onClick={handleNextMonth} 
        className="p-2 rounded-full hover:bg-slate-200 transition-colors duration-200"
        aria-label="Next month"
      >
        <ChevronRightIcon className="w-6 h-6 text-slate-600" />
      </button>
    </div>
  );
};

export default MonthSelector;
