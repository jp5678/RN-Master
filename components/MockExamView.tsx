
import React, { useState, useEffect, useCallback } from 'react';
import { QuizQuestion, QuizResult, Difficulty } from '../types';

interface MockExamViewProps {
  questions: QuizQuestion[];
  onFinish: (result: QuizResult, userAnswers: (number | null)[]) => void;
  onCancel: () => void;
}

const DifficultyBadge: React.FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  const styles = {
    Easy: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', label: '쉬움', icon: 'fa-gauge-low' },
    Medium: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', label: '보통', icon: 'fa-gauge' },
    Hard: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100', label: '어려움', icon: 'fa-gauge-high' },
  }[difficulty] || { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100', label: '미분류', icon: 'fa-gauge' };

  return (
    <span className={`${styles.bg} ${styles.text} ${styles.border} border text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1.5 shadow-sm`}>
      <i className={`fas ${styles.icon}`}></i>
      {styles.label}
    </span>
  );
};

const MockExamView: React.FC<MockExamViewProps> = ({ questions, onFinish, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [timeLeft, setTimeLeft] = useState(questions.length * 60);

  const finishExam = useCallback(() => {
    const correctCount = userAnswers.reduce((acc, ans, idx) => {
      return ans === questions[idx].correctAnswerIndex ? (acc || 0) + 1 : (acc || 0);
    }, 0) || 0;

    onFinish({
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      wrongAnswers: questions.length - correctCount,
      score: Math.round((correctCount / questions.length) * 100),
      subjectResults: {}
    }, userAnswers);
  }, [userAnswers, questions, onFinish]);

  useEffect(() => {
    if (timeLeft <= 0) {
      alert('제한 시간이 종료되었습니다. 시험이 자동 종료됩니다.');
      finishExam();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, finishExam]);

  const currentQuestion = questions[currentIndex];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const handleSelectOption = (index: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = index;
    setUserAnswers(newAnswers);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="sticky top-16 z-40 bg-indigo-600 text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between mb-8 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="bg-amber-400 text-slate-900 px-3 py-1 rounded-lg text-xs font-black uppercase">MOCK EXAM</div>
          <div className="text-xl font-black font-mono">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
        </div>
        <div className="text-indigo-100 text-sm font-bold">
          {currentIndex + 1} / {questions.length} 문항
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 min-h-[450px] flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 flex flex-col items-end gap-2">
           <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-3 py-1 rounded-full border border-indigo-100">
             {currentQuestion?.subject}
           </span>
           <DifficultyBadge difficulty={currentQuestion?.difficulty || 'Medium'} />
        </div>

        <div className="mb-8 mt-12">
          <h3 className="text-xl font-bold text-slate-800 leading-relaxed">
            Q{currentIndex + 1}. {currentQuestion?.question}
          </h3>
        </div>

        <div className="space-y-3 flex-grow">
          {currentQuestion?.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all flex items-center font-medium ${
                userAnswers[currentIndex] === idx
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="mr-4 flex-shrink-0 w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs">
                {idx + 1}
              </span>
              <span className="flex-grow">{option}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 flex justify-between gap-4">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="px-6 py-4 rounded-xl font-bold border-2 border-slate-100 text-slate-400 hover:bg-slate-50 disabled:opacity-0 transition-all"
          >
            <i className="fas fa-arrow-left"></i>
          </button>
          
          <div className="flex-grow flex gap-4">
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(currentIndex + 1)}
                className="flex-1 py-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg"
              >
                다음 문제
              </button>
            ) : (
              <button
                onClick={() => {
                   if (window.confirm('시험을 종료하고 제출하시겠습니까?')) finishExam();
                }}
                className="flex-1 py-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg"
              >
                시험 종료 및 제출
              </button>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={onCancel}
        className="block mx-auto text-slate-400 hover:text-rose-500 font-medium transition-colors"
      >
        응시 포기하기
      </button>
    </div>
  );
};

export default MockExamView;
