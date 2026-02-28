
import React from 'react';
import { MockExamResult, Subject } from '../types';

interface MockExamResultViewProps {
  result: MockExamResult;
  onHome: () => void;
}

const MockExamResultView: React.FC<MockExamResultViewProps> = ({ result, onHome }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn py-4">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-slate-800 tracking-tight">실전 모의고사 리포트</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Integrated Mock Exam Results</p>
      </div>

      <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-100">
        <div className="flex flex-col items-center mb-10">
           <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-slate-100"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * result.score) / 100}
                  className="text-indigo-600 transition-all duration-1000"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl font-black text-slate-800">{result.score}</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Score</span>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 text-center">
            <p className="text-indigo-600 text-xs font-black uppercase tracking-widest mb-1">정답 문항</p>
            <p className="text-3xl font-black text-indigo-900">{result.correctAnswers} / {result.totalQuestions}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center">
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">합격 여부</p>
            <p className={`text-3xl font-black ${result.score >= 60 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {result.score >= 60 ? 'PASS' : 'FAIL'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <i className="fas fa-list-check text-indigo-500"></i> 과목별 성취도
          </h3>
          <div className="space-y-3">
            {(Object.entries(result.subjectBreakdown) as [string, { total: number; correct: number }][]).map(([subject, stats]) => (
              <div key={subject} className="bg-slate-50 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex justify-between items-center px-1">
                  <span className="font-bold text-slate-700">{subject}</span>
                  <span className="text-sm font-black text-slate-400">{stats.correct} / {stats.total}</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${stats.correct / stats.total >= 0.6 ? 'bg-indigo-500' : 'bg-rose-400'}`} 
                    style={{ width: `${(stats.correct / stats.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3">
           <button
             onClick={onHome}
             className="w-full py-5 rounded-2xl font-black bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-xl active:scale-95"
           >
             확인 완료
           </button>
           <p className="text-center text-slate-400 text-xs font-medium">
             학습 기록은 학습 통계 탭에서 언제든 다시 볼 수 있습니다.
           </p>
        </div>
      </div>
    </div>
  );
};

export default MockExamResultView;
