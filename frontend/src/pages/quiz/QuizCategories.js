import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const QuizCategories = () => {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Available categories with their metadata
  const categoryData = {
    'JavaScript': {
      icon: '🟨',
      description: 'Test your JavaScript knowledge with ES6+, DOM manipulation, and more.',
      difficulty: 'Beginner to Advanced',
      estimatedTime: '10 min'
    },
    'React': {
      icon: '⚛️',
      description: 'Components, hooks, state management, and React ecosystem.',
      difficulty: 'Intermediate',
      estimatedTime: '10 min'
    },
    'Python': {
      icon: '🐍',
      description: 'Python fundamentals, data structures, and popular libraries.',
      difficulty: 'Beginner to Advanced',
      estimatedTime: '10 min'
    },
    'SQL': {
      icon: '🗄️',
      description: 'Database queries, joins, indexing, and database design.',
      difficulty: 'Beginner to Intermediate',
      estimatedTime: '10 min'
    },
    'Java': {
      icon: '☕',
      description: 'Object-oriented programming, collections, and Java ecosystem.',
      difficulty: 'Intermediate',
      estimatedTime: '10 min'
    },
    'Node.js': {
      icon: '🟢',
      description: 'Server-side JavaScript, Express, APIs, and backend development.',
      difficulty: 'Intermediate',
      estimatedTime: '10 min'
    }
  };

  useEffect(() => {
    fetchAvailableCategories();
  }, []);

  const fetchAvailableCategories = async () => {
    try {
      setLoading(true);

      console.log('Fetching categories from backend...');

      // Get questions debug to see what categories are available
      const response = await fetch('http://localhost:5000/api/questions/debug');
      const data = await response.json();

      console.log('Categories response:', data);

      if (data.success && data.data.length > 0) {
        // Extract unique categories from questions
        const uniqueCategories = [...new Set(data.data.map(q => q.category))];
        console.log('Unique categories found:', uniqueCategories);

        // Create category objects with metadata
        const categoryObjects = uniqueCategories.map(category => ({
          id: category.toLowerCase().replace(/\s+/g, '-'),
          name: category,
          questions: data.data.filter(q => q.category === category).length,
          ...categoryData[category] || {
            icon: '📚',
            description: `Test your ${category} knowledge.`,
            difficulty: 'Mixed',
            estimatedTime: '10 min'
          }
        }));

        console.log('Category objects created:', categoryObjects);
        setCategories(categoryObjects);
        toast.success(`Loaded ${categoryObjects.length} quiz categories!`);
      } else {
        console.log('No questions found in response');
        toast.error('No quiz questions available. Please contact administrator.');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load quiz categories.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Choose a Category</h1>
          <p className="text-gray-600 mt-2">Select a topic to test your knowledge</p>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">
              No Quiz Categories Available
            </h2>
            <p className="text-gray-600 mb-8">
              Quiz questions are being prepared. Please check back later.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/quiz/${category.name.toLowerCase()}`}
                className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 p-6 text-center group hover:-translate-y-1"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {category.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {category.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{category.description}</p>

                <div className="flex justify-between items-center text-xs text-gray-500 mb-4">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {category.difficulty}
                  </span>
                  <span>{category.questions} questions</span>
                  <span>⏱️ {category.estimatedTime}</span>
                </div>

                <div className="bg-blue-600 text-white px-4 py-2 rounded-lg group-hover:bg-blue-700 transition-colors">
                  Start Quiz
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            Each quiz contains 5 questions with a 5-minute time limit. Good luck! 🍀
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuizCategories;
