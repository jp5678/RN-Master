
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { QuizResult, Subject } from '../types';

interface ResultViewProps {
  result: QuizResult;
  subject: Subject;
  onRetry: () => void;
  onHome: () => void;
  onViewNotes: () => void;
  onViewStats: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, subject, onRetry, onHome, onViewNotes, onViewStats }) => {
  const data = [
    { name: '정답', value: result.correctAnswers },
    { name: '오답', value: result.wrongAnswers },
  ];

  const COLORS = ['#10b981', '#f43f5e'];

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-800">학습 결과</h2>
        <p className="text-slate-500 font-medium">{subject}</p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 flex flex-col items-center">
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="text-center -mt-36 mb-16 relative">
          <span className="text-5xl font-black text-slate-800">{result.score}</span>
          <span className="text-xl font-bold text-slate-400 ml-1">점</span>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mt-10">
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-center">
            <p className="text-sm font-bold text-emerald-600 mb-1">정답</p>
            <p className="text-2xl font-black text-emerald-700">{result.correctAnswers} <span className="text-sm">개</span></p>
          </div>
          <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 text-center">
            <p className="text-sm font-bold text-rose-600 mb-1">오답</p>
            <p className="text-2xl font-black text-rose-700">{result.wrongAnswers} <span className="text-sm">개</span></p>
          </div>
        </div>

        <div className="mt-10 w-full space-y-4">
          <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-indigo-900 text-center">
            <p className="font-bold">
              {result.score >= 80 ? '참 잘했어요! 완벽에 가깝습니다.' : 
               result.score >= 60 ? '좋은 결과입니다! 오답 노트를 확인해보세요.' : 
               '아쉽네요. 조금 더 개념 정리가 필요해 보여요.'}
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onRetry}
              className="py-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg"
            >
              다시 도전하기
            </button>
            <button
              onClick={onViewNotes}
              className="py-4 rounded-xl font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all shadow-lg"
            >
              오답노트 보기
            </button>
          </div>

          <button
            onClick={onViewStats}
            className="w-full py-4 rounded-xl font-bold border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 transition-all"
          >
            전체 학습 기록 확인
          </button>
          
          <button
            onClick={onHome}
            className="w-full py-4 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
          >
            메인으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
