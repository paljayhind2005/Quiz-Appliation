import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const QuizResults = () => {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get results from navigation state or fetch from API
    if (location.state?.results) {
      setResults(location.state.results);
      setLoading(false);
    } else {
      // If no state, redirect back to quiz categories
      navigate('/quiz');
    }
  }, [location.state, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Results Not Found</h1>
            <p className="text-gray-600 mb-8">Unable to load quiz results.</p>
            <Link
              to="/quiz"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Quiz Categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 90) return 'Excellent! 🎉';
    if (percentage >= 80) return 'Great job! 👏';
    if (percentage >= 70) return 'Good work! 👍';
    if (percentage >= 60) return 'Not bad! 😊';
    return 'Keep practicing! 💪';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Quiz Results</h1>
            <p className="text-gray-600 mt-2">{location.state?.category} Quiz</p>
          </div>

          {/* Score Summary */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="text-center">
              <div className={`text-6xl font-bold mb-4 ${getScoreColor(results.percentage)}`}>
                {results.percentage}%
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {getScoreMessage(results.percentage)}
              </h2>
              <p className="text-gray-600 mb-6">
                You scored {results.score} out of {results.totalQuestions} questions correctly
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{results.score}</div>
                  <div className="text-gray-600">Correct Answers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">
                    {results.totalQuestions - results.score}
                  </div>
                  <div className="text-gray-600">Incorrect Answers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-600">{results.totalQuestions}</div>
                  <div className="text-gray-600">Total Questions</div>
                </div>
              </div>
            </div>
          </div>

          {/* Question Review */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Question Review</h3>

            <div className="space-y-6">
              {results.questions.map((question, index) => (
                <div key={question.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-lg font-medium text-gray-900 flex-1">
                      {index + 1}. {question.question}
                    </h4>
                    <div className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                      question.isCorrect
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {question.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const isCorrect = optionIndex === question.correctAnswer;
                      const isUserAnswer = optionIndex === question.userAnswer;

                      let className = 'p-3 rounded-lg border ';
                      if (isCorrect) {
                        className += 'bg-green-50 border-green-200 text-green-800';
                      } else if (isUserAnswer && !isCorrect) {
                        className += 'bg-red-50 border-red-200 text-red-800';
                      } else {
                        className += 'bg-gray-50 border-gray-200 text-gray-700';
                      }

                      return (
                        <div key={optionIndex} className={className}>
                          <div className="flex items-center">
                            <span className="font-medium mr-2">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            <span>{option.text}</span>
                            {isCorrect && <span className="ml-auto text-green-600">✓ Correct Answer</span>}
                            {isUserAnswer && !isCorrect && <span className="ml-auto text-red-600">Your Answer</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {question.userAnswer === null && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <span className="text-yellow-800">⚠️ You didn't answer this question</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={`/quiz/${location.state?.category?.toLowerCase()}`}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors text-center"
              >
                Retake Quiz
              </Link>
              <Link
                to="/quiz"
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors text-center"
              >
                Try Another Category
              </Link>
              <Link
                to="/dashboard"
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors text-center"
              >
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
