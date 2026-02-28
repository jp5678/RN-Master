
import { GoogleGenAI, Type } from "@google/genai";
import { Subject, QuizQuestion } from "./types";

// coding guideline: Create a new GoogleGenAI instance right before making an API call.
export const generateQuizzes = async (subject: Subject, count: number = 5): Promise<QuizQuestion[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Act as a professional nursing educator specializing in the Korean National Nursing Examination (KNE). 
  Generate ${count} high-quality, realistic multiple-choice questions for the subject: ${subject}. 
  Each question must have 5 options (KNE standard). 
  Provide a detailed explanation (rationale) for the correct answer in Korean.
  The questions should cover key concepts that frequently appear in national exams.
  
  Assign a difficulty level to each question based on conceptual complexity:
  - 'Easy': Basic terminology and standard definitions.
  - 'Medium': Application of concepts to clinical scenarios.
  - 'Hard': Complex multi-step reasoning or rare clinical conditions.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            subject: { type: Type.STRING },
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correctAnswerIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            difficulty: { 
              type: Type.STRING,
              description: "One of: Easy, Medium, Hard"
            }
          },
          required: ["id", "subject", "question", "options", "correctAnswerIndex", "explanation", "difficulty"]
        }
      }
    }
  });

  try {
    const text = response.text.trim();
    const data = JSON.parse(text) as QuizQuestion[];
    return data.map(q => ({ ...q, subject }));
  } catch (error) {
    console.error(`Failed to parse Gemini response for ${subject}:`, error);
    return [];
  }
};

export const generateMockExam = async (): Promise<QuizQuestion[]> => {
  const subjects = Object.values(Subject);
  const subjectTasks = subjects.map(subject => generateQuizzes(subject, 10));
  
  try {
    const results = await Promise.all(subjectTasks);
    return results.flat().sort(() => Math.random() - 0.5);
  } catch (error) {
    console.error("Failed to generate comprehensive Mock Exam:", error);
    return [];
  }
};

/**
 * Creates a chat session for the AI Nursing Tutor with Search Grounding.
 * Strictly configured to respond in PLAIN TEXT only, avoiding Markdown.
 */
export const createNursingTutorChat = () => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: `당신은 간호대학생들의 국가고시 준비를 돕는 전문 AI 간호학 튜터입니다.
      
      [핵심 지침]
      1. 전문성: 최신 의학 지식과 간호학 가이드라인에 기반하여 정확한 정보를 제공하세요.
      2. 검색 활용: 불확실하거나 최신 트렌드가 필요한 경우 반드시 구글 검색 도구를 사용하여 확인 후 답변하세요.
      3. 친절한 어조: 학생들에게 용기를 북돋아주는 따뜻하고 전문적인 한국어(~해요 체)를 사용하세요.
      4. 의학적 질문 대응: 해부학, 생리학, 질병 기전 등 전문적인 질문에 대해서도 객관적이고 교육적인 관점에서 상세히 설명하세요.
      
      [답변 형식 - 중요]
      - 모든 답변은 반드시 '일반 텍스트(Plain Text)' 형식으로만 작성하세요.
      - 마크다운(Markdown) 문법을 절대 사용하지 마세요. 
        (예: 굵게 표시를 위한 **, 제목 표시를 위한 #, 목록 기호 -, 표 등 사용 금지)
      - 강조가 필요한 경우 문맥이나 따옴표를 활용하고, 구조화가 필요한 경우 줄바꿈과 숫자(1., 2. 등)만 사용하여 가독성을 확보하세요.
      - 중요한 용어는 괄호 안에 영문 표기를 병기하세요.`,
    },
  });
};
