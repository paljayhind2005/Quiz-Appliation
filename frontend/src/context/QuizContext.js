import React, { createContext, useContext, useReducer } from 'react';

// Initial state
const initialState = {
  currentQuiz: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  timeRemaining: 0,
  isQuizActive: false,
  quizResults: null
};

// Action types
const QUIZ_ACTIONS = {
  START_QUIZ: 'START_QUIZ',
  SET_QUESTIONS: 'SET_QUESTIONS',
  ANSWER_QUESTION: 'ANSWER_QUESTION',
  NEXT_QUESTION: 'NEXT_QUESTION',
  COMPLETE_QUIZ: 'COMPLETE_QUIZ',
  RESET_QUIZ: 'RESET_QUIZ',
  UPDATE_TIME: 'UPDATE_TIME'
};

// Reducer function
const quizReducer = (state, action) => {
  switch (action.type) {
    case QUIZ_ACTIONS.START_QUIZ:
      return {
        ...state,
        currentQuiz: action.payload,
        isQuizActive: true,
        currentQuestionIndex: 0,
        answers: [],
        quizResults: null
      };

    case QUIZ_ACTIONS.SET_QUESTIONS:
      return {
        ...state,
        questions: action.payload
      };

    case QUIZ_ACTIONS.ANSWER_QUESTION:
      const newAnswers = [...state.answers];
      newAnswers[state.currentQuestionIndex] = action.payload;
      return {
        ...state,
        answers: newAnswers
      };

    case QUIZ_ACTIONS.NEXT_QUESTION:
      return {
        ...state,
        currentQuestionIndex: state.currentQuestionIndex + 1
      };

    case QUIZ_ACTIONS.COMPLETE_QUIZ:
      return {
        ...state,
        isQuizActive: false,
        quizResults: action.payload
      };

    case QUIZ_ACTIONS.RESET_QUIZ:
      return initialState;

    case QUIZ_ACTIONS.UPDATE_TIME:
      return {
        ...state,
        timeRemaining: action.payload
      };

    default:
      return state;
  }
};

// Create context
const QuizContext = createContext();

// Quiz provider component
export const QuizProvider = ({ children }) => {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  // Quiz actions
  const startQuiz = (quizData) => {
    dispatch({ type: QUIZ_ACTIONS.START_QUIZ, payload: quizData });
  };

  const setQuestions = (questions) => {
    dispatch({ type: QUIZ_ACTIONS.SET_QUESTIONS, payload: questions });
  };

  const answerQuestion = (answer) => {
    dispatch({ type: QUIZ_ACTIONS.ANSWER_QUESTION, payload: answer });
  };

  const nextQuestion = () => {
    dispatch({ type: QUIZ_ACTIONS.NEXT_QUESTION });
  };

  const completeQuiz = (results) => {
    dispatch({ type: QUIZ_ACTIONS.COMPLETE_QUIZ, payload: results });
  };

  const resetQuiz = () => {
    dispatch({ type: QUIZ_ACTIONS.RESET_QUIZ });
  };

  const updateTime = (time) => {
    dispatch({ type: QUIZ_ACTIONS.UPDATE_TIME, payload: time });
  };

  const value = {
    ...state,
    startQuiz,
    setQuestions,
    answerQuestion,
    nextQuestion,
    completeQuiz,
    resetQuiz,
    updateTime
  };

  return (
    <QuizContext.Provider value={value}>
      {children}
    </QuizContext.Provider>
  );
};

// Custom hook to use quiz context
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};

export default QuizContext;
