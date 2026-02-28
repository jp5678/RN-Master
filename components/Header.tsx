
import React from 'react';

interface HeaderProps {
  onHomeClick: () => void;
  onNotesClick: () => void;
  onStatsClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onHomeClick, 
  onNotesClick, 
  onStatsClick 
}) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-[60] border-b border-slate-100">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-4xl">
        <button 
          onClick={onHomeClick}
          className="flex items-center space-x-2 group"
        >
          <div className="bg-indigo-600 text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-lg group-hover:bg-indigo-700 transition-colors flex-shrink-0">
            <i className="fas fa-user-nurse text-xl"></i>
          </div>
          <h1 className="text-sm sm:text-lg font-black text-slate-800 tracking-tight text-left leading-tight">
            Registered Nurse (RN) Master
          </h1>
        </button>

        <nav className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
          <button 
            onClick={onStatsClick}
            className="text-slate-600 hover:text-indigo-600 font-bold transition-colors p-2 flex items-center gap-2 text-sm rounded-lg hover:bg-slate-50"
          >
            <i className="fas fa-chart-bar"></i>
            <span className="hidden md:inline">통계</span>
          </button>
          <button 
            onClick={onNotesClick}
            className="text-slate-600 hover:text-indigo-600 font-bold transition-colors p-2 flex items-center gap-2 text-sm rounded-lg hover:bg-slate-50"
          >
            <i className="fas fa-book-open"></i>
            <span className="hidden md:inline">오답노트</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
