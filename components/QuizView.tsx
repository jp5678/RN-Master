
import React, { useState } from 'react';
import { QuizQuestion, QuizResult, Subject, Difficulty } from '../types';

interface QuizViewProps {
  questions: QuizQuestion[];
  subject: Subject;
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
    <span className={`${styles.bg} ${styles.text} ${styles.border} border text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1.5`}>
      <i className={`fas ${styles.icon}`}></i>
      {styles.label}
    </span>
  );
};

const QuizView: React.FC<QuizViewProps> = ({ questions, subject, onFinish, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [showRationale, setShowRationale] = useState(false);

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const handleSelectOption = (index: number) => {
    if (showRationale) return; // 이미 선택한 경우 무시
    
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = index;
    setUserAnswers(newAnswers);
    
    // 선택 즉시 정답 및 해설 표시
    setShowRationale(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowRationale(false);
    } else {
      const correctCount = userAnswers.reduce((acc, ans, idx) => {
        return ans === questions[idx].correctAnswerIndex ? (acc || 0) + 1 : (acc || 0);
      }, 0) || 0;

      onFinish({
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        wrongAnswers: questions.length - correctCount,
        score: Math.round((correctCount / questions.length) * 100),
        subjectResults: { [subject]: correctCount }
      }, userAnswers);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm font-medium text-slate-500">
          <span className="font-bold text-indigo-600">{subject}</span>
          <span className="font-mono">{currentIndex + 1} / {questions.length}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
          <div 
            className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 min-h-[400px] flex flex-col animate-fadeIn">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <DifficultyBadge difficulty={currentQuestion.difficulty} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 leading-relaxed">
            <span className="text-indigo-600 mr-2">Q{currentIndex + 1}.</span>
            {currentQuestion.question}
          </h3>
        </div>

        <div className="space-y-3 flex-grow">
          {currentQuestion.options.map((option, idx) => {
            let bgColor = 'bg-white border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200';
            let icon = null;
            let circleStyle = 'border-current';

            // 정오 사항 표시 로직
            if (showRationale) {
              const isSelected = userAnswers[currentIndex] === idx;
              const isCorrect = idx === currentQuestion.correctAnswerIndex;

              if (isSelected) {
                if (isCorrect) {
                  // 내가 고른게 정답일 때: 옅은 초록색
                  bgColor = 'bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm';
                  icon = <i className="fas fa-check-circle ml-auto text-emerald-600"></i>;
                  circleStyle = 'bg-emerald-600 border-emerald-600 text-white';
                } else {
                  // 내가 고른게 오답일 때: 옅은 빨간색
                  bgColor = 'bg-rose-100 border-rose-300 text-rose-900';
                  icon = <i className="fas fa-times-circle ml-auto text-rose-600"></i>;
                  circleStyle = 'bg-rose-600 border-rose-600 text-white';
                }
              } else {
                // 선택하지 않은 다른 보기들 (정답 하이라이트 미제공)
                bgColor = 'bg-slate-50 border-slate-100 text-slate-300 opacity-60';
                circleStyle = 'border-slate-200 text-slate-200';
              }
            } else if (userAnswers[currentIndex] === idx) {
              bgColor = 'bg-indigo-600 border-indigo-600 text-white shadow-md';
              circleStyle = 'border-white/50 bg-white/10';
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                disabled={showRationale}
                className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all flex items-center font-medium group ${bgColor}`}
              >
                <span className={`mr-4 flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold transition-colors ${circleStyle}`}>
                  {idx + 1}
                </span>
                <span className="flex-grow">{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {showRationale && (
          <div className="mt-8 p-6 bg-indigo-50 rounded-2xl border border-indigo-100 animate-slideDown">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <i className="fas fa-lightbulb text-sm"></i>
              </div>
              <h4 className="font-black text-indigo-900">전문가 해설</h4>
            </div>
            <p className="text-indigo-800 text-sm leading-relaxed whitespace-pre-wrap font-medium">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        <div className="mt-8">
          <button
            onClick={handleNext}
            disabled={!showRationale}
            className="w-full py-5 rounded-2xl font-black bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-xl disabled:opacity-0 disabled:translate-y-4 transform transition-transform duration-300"
          >
            {currentIndex < questions.length - 1 ? '다음 문제로 이동' : '최종 결과 확인하기'}
            <i className="fas fa-arrow-right ml-2"></i>
          </button>
        </div>
      </div>

      <button 
        onClick={onCancel}
        className="block mx-auto text-slate-400 hover:text-rose-500 font-bold transition-colors py-2 text-sm"
      >
        학습 중단 및 홈으로
      </button>
    </div>
  );
};

export default QuizView;
