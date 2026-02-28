
import React from 'react';
import { Subject } from '../types';

interface SubjectSelectorProps {
  onSelect: (subject: Subject) => void;
}

const subjects = [
  { type: Subject.ADULT, icon: 'fa-heart-pulse', color: 'bg-red-50 text-red-600 border-red-100' },
  { type: Subject.MATERNITY, icon: 'fa-baby', color: 'bg-pink-50 text-pink-600 border-pink-100' },
  { type: Subject.PEDIATRIC, icon: 'fa-child', color: 'bg-yellow-50 text-yellow-600 border-yellow-100' },
  { type: Subject.COMMUNITY, icon: 'fa-hospital-user', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { type: Subject.PSYCHIATRIC, icon: 'fa-brain', color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { type: Subject.MANAGEMENT, icon: 'fa-briefcase-medical', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { type: Subject.FUNDAMENTAL, icon: 'fa-syringe', color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  { type: Subject.LAW, icon: 'fa-gavel', color: 'bg-slate-100 text-slate-600 border-slate-200' },
];

const SubjectSelector: React.FC<SubjectSelectorProps> = ({ onSelect }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {subjects.map((subj) => (
        <button
          key={subj.type}
          onClick={() => onSelect(subj.type)}
          className={`group flex flex-col items-center justify-center p-6 rounded-2xl border-2 hover:border-indigo-400 hover:shadow-xl transition-all active:scale-95 ${subj.color}`}
        >
          <i className={`fas ${subj.icon} text-3xl mb-3 group-hover:scale-110 transition-transform`}></i>
          <span className="font-bold text-slate-800 text-sm sm:text-base">{subj.type}</span>
        </button>
      ))}
    </div>
  );
};

export default SubjectSelector;
