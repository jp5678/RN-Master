
export enum Subject {
  ADULT = '성인간호학',
  MATERNITY = '모성간호학',
  PEDIATRIC = '아동간호학',
  COMMUNITY = '지역사회간호학',
  PSYCHIATRIC = '정신간호학',
  MANAGEMENT = '간호관리학',
  FUNDAMENTAL = '기본간호학',
  LAW = '보건의약관계법규'
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion {
  id: string;
  subject: Subject;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: Difficulty;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  score: number;
  subjectResults: { [key in Subject]?: number };
}

export interface MockExamResult extends QuizResult {
  timeTaken: number;
  subjectBreakdown: {
    [key in Subject]?: {
      total: number;
      correct: number;
    }
  };
}

export interface IncorrectNote extends QuizQuestion {
  savedAt: number;
}

export interface SubjectStats {
  correct: number;
  wrong: number;
}

export type GlobalStats = {
  [key in Subject]?: SubjectStats;
};

// Added User interface to fix import error in LoginView.tsx
export interface User {
  nickname: string;
  avatarUrl: string;
  joinDate: number;
}
