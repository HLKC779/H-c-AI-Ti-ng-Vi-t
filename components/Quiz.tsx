
// components/Quiz.tsx
import React, { useState, useMemo } from 'react';
import { Quiz } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface QuizProps {
  topic: string;
  questions: Quiz | null;
  error: string | null;
  onClose: () => void;
  onRetry?: () => void;
}

const QuizComponent: React.FC<QuizProps> = ({ topic, questions, error, onClose, onRetry }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSelectAnswer = (option: string) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: option,
    }));
  };

  const handleNext = () => {
    if (questions && currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const score = useMemo(() => {
    if (!isSubmitted || !questions) return 0;
    return questions.reduce((acc, question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        return acc + 1;
      }
      return acc;
    }, 0);
  }, [isSubmitted, questions, selectedAnswers]);
  
  const scorePercentage = questions ? (score / questions.length) * 100 : 0;

  const renderContent = () => {
    if (error) {
      return (
        <div className="p-8 text-center text-red-700">
          <h3 className="text-xl font-bold mb-4">Lỗi khi tạo bài kiểm tra</h3>
          <p>{error}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="btn-danger mt-6"
            >
              Thử lại
            </button>
          )}
        </div>
      );
    }

    if (!questions) {
      return (
        <div className="p-8">
            <LoadingSpinner />
        </div>
      );
    }
    
    if (isSubmitted) {
      return (
        <div className="p-6 md:p-8">
          <h2 className="text-3xl font-bold text-center mb-4 text-slate-800">Kết quả bài kiểm tra</h2>
          <div className="text-center mb-6">
            <p className="text-lg text-slate-600">Bạn đã trả lời đúng</p>
            <p className="text-6xl font-extrabold text-teal-600 my-2">
              {score} / {questions.length}
            </p>
          </div>
          <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            {questions.map((q, index) => {
               const isCorrect = selectedAnswers[index] === q.correctAnswer;
               return (
                <div key={index} className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border`}>
                  <p className="font-semibold text-lg mb-2 text-slate-800">{index + 1}. {q.question}</p>
                  <p className="text-sm text-slate-600">Đáp án của bạn: <span className="font-bold">{selectedAnswers[index] || "Chưa trả lời"}</span></p>
                  {!isCorrect && <p className="text-sm text-green-700">Đáp án đúng: <span className="font-bold">{q.correctAnswer}</span></p>}
                </div>
               );
            })}
          </div>
        </div>
      );
    }

    const currentQuestion = questions[currentQuestionIndex];
    
    return (
      <div className="p-6 md:p-8">
        <h3 className="text-2xl font-semibold mb-6 text-slate-900">{currentQuestion.question}</h3>
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleSelectAnswer(option)}
              className={`w-full text-left p-4 border-2 rounded-lg transition-all duration-200 text-lg transform hover:scale-105
                ${selectedAnswers[currentQuestionIndex] === option
                  ? 'bg-teal-600 border-teal-600 text-white font-semibold shadow-lg'
                  : 'bg-white border-slate-300 hover:border-teal-400'
                }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    );
  };
  
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] overflow-hidden">
        <header className="flex-shrink-0">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
                <h2 className="text-xl font-bold text-slate-800">Bài kiểm tra: {topic}</h2>
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800" aria-label="Đóng bài kiểm tra">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            {questions && !isSubmitted && (
                 <div className="w-full bg-slate-200 h-2">
                    <div className="bg-teal-500 h-2 transition-all duration-300" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}></div>
                </div>
            )}
        </header>

        <main className="flex-grow overflow-y-auto">
          {renderContent()}
        </main>

        {questions && !isSubmitted && (
           <footer className="flex justify-between items-center p-4 border-t border-slate-200 bg-white/50">
           <button
             onClick={handlePrev}
             disabled={currentQuestionIndex === 0}
             className="btn btn-secondary disabled:opacity-50"
           >
             Trước
           </button>
            <p className="text-slate-600 font-medium">Câu {currentQuestionIndex + 1} / {questions.length}</p>
           {currentQuestionIndex === questions.length - 1 ? (
             <button
               onClick={handleSubmit}
               disabled={!selectedAnswers[currentQuestionIndex]}
               className="btn bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 disabled:opacity-50"
             >
               Nộp bài
             </button>
           ) : (
             <button
               onClick={handleNext}
               disabled={!selectedAnswers[currentQuestionIndex]}
               className="btn btn-primary disabled:opacity-50"
             >
               Tiếp theo
             </button>
           )}
         </footer>
        )}
         {isSubmitted && (
            <footer className="p-4 border-t border-slate-200 text-right">
                <button
                    onClick={onClose}
                    className="btn btn-primary"
                >
                    Đóng
                </button>
            </footer>
        )}
      </div>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default QuizComponent;
