
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { GlobalStats, Subject } from '../types';

interface StatsViewProps {
  onBack: () => void;
}

const StatsView: React.FC<StatsViewProps> = ({ onBack }) => {
  const stats: GlobalStats = useMemo(() => {
    const saved = localStorage.getItem('nursing_global_stats');
    return saved ? JSON.parse(saved) : {};
  }, []);

  const chartData = useMemo(() => {
    return Object.keys(Subject).map((key) => {
      const subjectName = Subject[key as keyof typeof Subject];
      const s = stats[subjectName] || { correct: 0, wrong: 0 };
      return {
        name: subjectName.replace('간호학', ''),
        정답: s.correct,
        오답: s.wrong,
        total: s.correct + s.wrong
      };
    }).filter(d => d.total > 0);
  }, [stats]);

  const aggregate = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    Object.values(stats).forEach(s => {
      correct += s.correct;
      wrong += s.wrong;
    });
    const total = correct + wrong;
    return {
      correct,
      wrong,
      total,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0
    };
  }, [stats]);

  const clearStats = () => {
    if (window.confirm('모든 학습 기록을 초기화하시겠습니까?')) {
      localStorage.removeItem('nursing_global_stats');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-chart-bar text-indigo-600"></i>
            학습 통계 리포트
          </h2>
          <p className="text-slate-500 text-sm">지금까지의 누적 학습 성과를 확인하세요.</p>
        </div>
        <button 
          onClick={onBack}
          className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
        >
          돌아가기
        </button>
      </div>

      {aggregate.total === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center shadow-sm border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-chart-line text-slate-300 text-3xl"></i>
          </div>
          <p className="text-slate-500 font-medium text-lg">아직 학습 데이터가 충분하지 않습니다.</p>
          <p className="text-slate-400 text-sm mt-2">퀴즈를 풀고 실력을 쌓아보세요!</p>
          <button 
            onClick={onBack}
            className="mt-8 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg transition-all"
          >
            첫 퀴즈 시작하기
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">누적 문제수</p>
              <p className="text-2xl font-black text-slate-800">{aggregate.total}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-emerald-600 text-xs font-bold mb-1 uppercase tracking-wider">총 정답수</p>
              <p className="text-2xl font-black text-emerald-600">{aggregate.correct}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-rose-600 text-xs font-bold mb-1 uppercase tracking-wider">총 오답수</p>
              <p className="text-2xl font-black text-rose-600">{aggregate.wrong}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-indigo-600 text-xs font-bold mb-1 uppercase tracking-wider">평균 정답률</p>
              <p className="text-2xl font-black text-indigo-600">{aggregate.accuracy}%</p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-8">과목별 성취도 분석</h3>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="정답" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                  <Bar dataKey="오답" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <button 
              onClick={clearStats}
              className="text-slate-400 hover:text-rose-500 text-sm font-medium transition-colors"
            >
              모든 통계 기록 초기화
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default StatsView;
