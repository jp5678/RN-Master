
import React, { useState, useCallback, useMemo } from 'react';
import { Subject, QuizQuestion, QuizResult, MockExamResult, IncorrectNote, GlobalStats } from './types';
import { generateQuizzes, generateMockExam } from './geminiService';
import Header from './components/Header';
import SubjectSelector from './components/SubjectSelector';
import QuizView from './components/QuizView';
import ResultView from './components/ResultView';
import IncorrectNotesView from './components/IncorrectNotesView';
import StatsView from './components/StatsView';
import LoadingOverlay from './components/LoadingOverlay';
import MockExamView from './components/MockExamView';
import MockExamResultView from './components/MockExamResultView';
import ChatAssistant from './components/ChatAssistant';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'quiz' | 'result' | 'notes' | 'stats' | 'mock' | 'mockResult'>('home');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [lastMockResult, setLastMockResult] = useState<MockExamResult | null>(null);

  const todaySolvedCount = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const dailyStats = JSON.parse(localStorage.getItem('rn_daily_solved') || '{}');
    return dailyStats[today] || 0;
  }, [currentView]);

  const userStatsSummary = useMemo(() => {
    const saved = localStorage.getItem('nursing_global_stats');
    if (!saved) return { total: 0, accuracy: 0 };
    try {
      const stats: GlobalStats = JSON.parse(saved);
      let correct = 0;
      let total = 0;
      Object.values(stats).forEach(s => {
        if (s) {
          correct += s.correct;
          total += (s.correct + s.wrong);
        }
      });
      return {
        total,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0
      };
    } catch (e) {
      return { total: 0, accuracy: 0 };
    }
  }, [currentView]);

  const startQuiz = useCallback(async (subject: Subject) => {
    setLoadingMessage('AI가 최신 국가시험 출제 경향을 분석하여 문제를 생성하고 있습니다...');
    setIsLoading(true);
    setSelectedSubject(subject);
    try {
      const generated = await generateQuizzes(subject, 10);
      setQuizzes(generated);
      setCurrentView('quiz');
    } catch (error) {
      alert('문제를 불러오는데 실패했습니다. 네트워크 상태를 확인해주세요.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startMockExam = useCallback(async () => {
    setLoadingMessage('전 과목 통합 모의고사를 구성 중입니다. 총 80문항이 생성됩니다...');
    setIsLoading(true);
    try {
      const generated = await generateMockExam();
      setQuizzes(generated);
      setCurrentView('mock');
    } catch (error) {
      alert('모의고사를 생성하는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleQuizFinish = useCallback((result: QuizResult, userAnswers: (number | null)[]) => {
    const today = new Date().toISOString().split('T')[0];
    const dailyStats = JSON.parse(localStorage.getItem('rn_daily_solved') || '{}');
    dailyStats[today] = (dailyStats[today] || 0) + result.totalQuestions;
    localStorage.setItem('rn_daily_solved', JSON.stringify(dailyStats));

    const wrongQuestions = quizzes.filter((q, idx) => userAnswers[idx] !== q.correctAnswerIndex);
    if (wrongQuestions.length > 0) {
      const existingNotes: IncorrectNote[] = JSON.parse(localStorage.getItem('nursing_incorrect_notes') || '[]');
      const newNotes: IncorrectNote[] = wrongQuestions.map(q => ({
        ...q,
        savedAt: Date.now()
      }));
      const combined = [...newNotes, ...existingNotes].filter((note, index, self) =>
        index === self.findIndex((t) => t.question === note.question)
      );
      localStorage.setItem('nursing_incorrect_notes', JSON.stringify(combined.slice(0, 100)));
    }

    const globalStats: GlobalStats = JSON.parse(localStorage.getItem('nursing_global_stats') || '{}');
    quizzes.forEach((q, idx) => {
      const currentSubStats = globalStats[q.subject] || { correct: 0, wrong: 0 };
      const isCorrect = userAnswers[idx] === q.correctAnswerIndex;
      globalStats[q.subject] = {
        correct: currentSubStats.correct + (isCorrect ? 1 : 0),
        wrong: currentSubStats.wrong + (isCorrect ? 0 : 1)
      };
    });
    localStorage.setItem('nursing_global_stats', JSON.stringify(globalStats));

    if (currentView === 'mock') {
      const breakdown: MockExamResult['subjectBreakdown'] = {};
      quizzes.forEach((q, idx) => {
        if (!breakdown[q.subject]) breakdown[q.subject] = { total: 0, correct: 0 };
        breakdown[q.subject]!.total++;
        if (userAnswers[idx] === q.correctAnswerIndex) breakdown[q.subject]!.correct++;
      });
      setLastMockResult({ ...result, timeTaken: 0, subjectBreakdown: breakdown });
      setCurrentView('mockResult');
    } else {
      setLastResult(result);
      setCurrentView('result');
    }
  }, [quizzes, currentView]);

  const reset = useCallback(() => {
    setCurrentView('home');
    setSelectedSubject(null);
    setQuizzes([]);
    setLastResult(null);
    setLastMockResult(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header 
        onHomeClick={reset} 
        onNotesClick={() => setCurrentView('notes')} 
        onStatsClick={() => setCurrentView('stats')} 
      />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {currentView === 'home' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Hero Section */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden border border-white/10">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <i className="fas fa-user-md text-[140px] text-white"></i>
              </div>
              <div className="relative z-10">
                <div className="mb-4">
                  <h2 className="text-2xl font-black text-white leading-tight">
                    Registered Nurse (RN) Master
                  </h2>
                  <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest opacity-80 mt-1">
                    간호사 국가시험 합격의 주인공은 바로 당신입니다
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-white text-sm font-bold">오늘의 학습 목표</p>
                      <span className="text-indigo-200 text-xs font-black">{todaySolvedCount} / 30 문항</span>
                    </div>
                    <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-400 h-full transition-all duration-1000" 
                        style={{ width: `${Math.min((todaySolvedCount / 30) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-white/60 text-[10px] mt-3 italic">매일 30문항 이상 풀기로 기초를 탄탄히 다지세요!</p>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1 bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/10 text-center">
                      <p className="text-white/60 text-[10px] font-bold uppercase mb-1">전체 풀이</p>
                      <p className="text-2xl font-black text-white">{userStatsSummary.total}</p>
                    </div>
                    <div className="flex-1 bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/10 text-center">
                      <p className="text-white/60 text-[10px] font-bold uppercase mb-1">정답률</p>
                      <p className="text-2xl font-black text-amber-300">{userStatsSummary.accuracy}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mock Exam Promo */}
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-[2rem] p-8 shadow-xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 group hover:shadow-2xl hover:shadow-indigo-500/20 transition-all relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10">
                 <i className="fas fa-file-invoice text-9xl text-white transform rotate-12 translate-x-4"></i>
               </div>
               
               <div className="flex items-center gap-6 relative z-10">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm text-white rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform border border-white/20">
                    <i className="fas fa-file-signature text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-white text-xl font-black tracking-tight">실전 모의고사 (80문항)</h3>
                    <p className="text-indigo-100 text-sm font-medium opacity-90">전 과목 통합 출제 | 실전 감각을 극대화하세요</p>
                  </div>
               </div>
               <button 
                onClick={startMockExam}
                className="relative z-10 bg-white text-indigo-600 hover:bg-indigo-50 px-8 py-4 rounded-xl font-bold transition-all shadow-lg active:scale-95 whitespace-nowrap border-2 border-transparent hover:border-indigo-100"
               >
                 시험 시작하기
               </button>
            </div>
            
            <div className="pt-4">
              <div className="flex items-center justify-between mb-6 px-1">
                <h3 className="text-xl font-black text-slate-800">과목별 집중 퀴즈</h3>
                <span className="text-xs font-bold text-slate-400">10문항씩 풀기</span>
              </div>
              <SubjectSelector onSelect={startQuiz} />
            </div>
          </div>
        )}

        {currentView === 'quiz' && selectedSubject && <QuizView questions={quizzes} subject={selectedSubject} onFinish={handleQuizFinish} onCancel={reset} />}
        {currentView === 'mock' && <MockExamView questions={quizzes} onFinish={handleQuizFinish} onCancel={reset} />}
        {currentView === 'result' && lastResult && <ResultView result={lastResult} subject={selectedSubject!} onRetry={() => startQuiz(selectedSubject!)} onHome={reset} onViewNotes={() => setCurrentView('notes')} onViewStats={() => setCurrentView('stats')} />}
        {currentView === 'mockResult' && lastMockResult && <MockExamResultView result={lastMockResult} onHome={reset} />}
        {currentView === 'notes' && <IncorrectNotesView onBack={reset} />}
        {currentView === 'stats' && <StatsView onBack={reset} />}
      </main>

      <footer className="bg-white border-t py-10 text-center text-slate-400 text-xs font-bold tracking-tight">
        <div className="flex justify-center gap-6 mb-4 text-slate-300">
          <i className="fas fa-stethoscope"></i>
          <i className="fas fa-heartbeat"></i>
          <i className="fas fa-notes-medical"></i>
        </div>
        &copy; 2026 Prof. Jeffrey, Dept. of Nursing, Cheongam University. All rights reserved.<br/>
        Professional Nursing Education Support Platform.
      </footer>

      {isLoading && <LoadingOverlay message={loadingMessage} />}
      <ChatAssistant />
    </div>
  );
};

export default App;
