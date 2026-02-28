
import React, { useState, useEffect } from 'react';
import { IncorrectNote, Difficulty } from '../types';

interface IncorrectNotesViewProps {
  onBack: () => void;
}

const DifficultyBadge: React.FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  const styles = {
    Easy: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', label: '쉬움', icon: 'fa-gauge-low' },
    Medium: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', label: '보통', icon: 'fa-gauge' },
    Hard: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100', label: '어려움', icon: 'fa-gauge-high' },
  }[difficulty] || { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100', label: '미분류', icon: 'fa-gauge' };

  return (
    <span className={`${styles.bg} ${styles.text} ${styles.border} border text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 shadow-sm uppercase`}>
      <i className={`fas ${styles.icon}`}></i>
      {styles.label}
    </span>
  );
};

const IncorrectNotesView: React.FC<IncorrectNotesViewProps> = ({ onBack }) => {
  const [notes, setNotes] = useState<IncorrectNote[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('nursing_incorrect_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  const clearAll = () => {
    if (window.confirm('오답 노트를 초기화하시겠습니까?')) {
      localStorage.removeItem('nursing_incorrect_notes');
      setNotes([]);
    }
  };

  const removeNote = (idx: number) => {
    const updated = notes.filter((_, i) => i !== idx);
    setNotes(updated);
    localStorage.setItem('nursing_incorrect_notes', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-book-open text-indigo-600"></i>
            나의 오답노트
          </h2>
          <p className="text-slate-500 text-sm">총 {notes.length}개의 틀린 문제가 있습니다.</p>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={clearAll}
            className="text-rose-500 hover:text-rose-700 font-medium text-sm transition-colors"
          >
            모두 삭제
          </button>
          <button 
            onClick={onBack}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            돌아가기
          </button>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border-2 border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-check text-slate-300 text-2xl"></i>
          </div>
          <p className="text-slate-400 font-medium">아직 오답노트가 비어있습니다.</p>
          <button 
            onClick={onBack}
            className="mt-6 text-indigo-600 font-bold hover:underline"
          >
            퀴즈 풀러 가기
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note, index) => (
            <div key={`${note.id}-${index}`} className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 hover:border-indigo-200 transition-colors group relative">
              <button 
                onClick={() => removeNote(index)}
                className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 transition-colors p-2"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
              
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase">
                  {note.subject}
                </span>
                <DifficultyBadge difficulty={note.difficulty} />
                <span className="text-slate-400 text-[10px]">
                  {new Date(note.savedAt).toLocaleDateString()}
                </span>
              </div>
              
              <h3 className="font-bold text-slate-800 mb-4 pr-8">
                {note.question}
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                {note.options.map((opt, oIdx) => (
                  <div 
                    key={oIdx}
                    className={`p-3 rounded-lg text-sm border ${
                      oIdx === note.correctAnswerIndex 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold' 
                        : 'bg-slate-50 border-slate-100 text-slate-500'
                    }`}
                  >
                    <span className="mr-2 opacity-60">{oIdx + 1}.</span> {opt}
                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs mb-1">
                  <i className="fas fa-lightbulb"></i> 해설
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {note.explanation}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IncorrectNotesView;
