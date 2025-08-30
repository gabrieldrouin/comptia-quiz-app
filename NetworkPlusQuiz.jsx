import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const NetworkPlusQuiz = () => {
  // Sample questions - simplified format
  const defaultQuestions = [
    {
      id: 'osi_1',
      question: "Which OSI layer is responsible for routing packets between networks?",
      options: ["Layer 2 - Data Link", "Layer 3 - Network", "Layer 4 - Transport", "Layer 5 - Session"],
      correct: [1], // Network layer
      explanation: "Layer 3 (Network layer) is responsible for routing packets between different networks using logical addressing (IP addresses).",
      category: 'osi'
    },
    {
      id: 'osi_2',
      question: "What is the primary function of the Data Link layer?",
      options: ["Routing packets", "Error detection and correction", "Session management", "Data encryption"],
      correct: [1],
      explanation: "The Data Link layer (Layer 2) is responsible for error detection and correction within a single network segment.",
      category: 'osi'
    }
  ];

  // Categories mapping
  const categories = {
    'osi': 'OSI Reference Model',
    'cloud': 'Cloud Computing', 
    'protocols': 'Network Protocols',
    'ports': 'TCP & UDP Ports',
    'wireless': 'Wireless Networking',
    'ethernet': '802.3 Standards',
    'cabling': 'Network Cabling',
    'connectors': 'Cable Connectors'
  };

  // Session data state - simplified
  const [sessionData, setSessionData] = useState({
    history: [],
    attempted: 0,
    correct: 0
  });

  // Quiz state
  const [currentMode, setCurrentMode] = useState('standard');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionSet, setQuestionSet] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [shuffledCorrect, setShuffledCorrect] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  const [showQuestionList, setShowQuestionList] = useState(false);
  const [importStateText, setImportStateText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [importQuestions, setImportQuestions] = useState('');
  const [showQuestionImportBox, setShowQuestionImportBox] = useState(false);

  // Make questions stateful
  const [currentQuestions, setCurrentQuestions] = useState(defaultQuestions);
  const [questionsImported, setQuestionsImported] = useState(false);

  // Reset session when questions are imported
  useEffect(() => {
    if (questionsImported) {
      setSessionData({
        history: [],
        attempted: 0,
        correct: 0
      });
      setQuestionsImported(false);
    }
  }, [questionsImported]);

  // Calculate category performance
  const calculateCategoryStats = () => {
    const stats = {};
    Object.keys(categories).forEach(categoryKey => {
      const categoryQuestions = sessionData.history.filter(
        h => currentQuestions.find(q => q.id === h.id)?.category === categoryKey
      );
      if (categoryQuestions.length > 0) {
        const correct = categoryQuestions.filter(h => h.correct).length;
        stats[categoryKey] = {
          accuracy: (correct / categoryQuestions.length) * 100,
          attempted: categoryQuestions.length,
          correct: correct
        };
      }
    });
    return stats;
  };

  // Generate question set based on mode
  const generateQuestionSet = (mode) => {
    let filteredQuestions = [...currentQuestions];
    
    switch(mode) {
      case 'review':
        // Questions that are currently in failed state (last attempt was incorrect)
        filteredQuestions = currentQuestions.filter(q => getQuestionStatus(q.id) === 'failed');
        break;
        
      default: // standard
        // Exclude questions already answered in this session
        const answeredIds = sessionData.history.map(h => h.id);
        filteredQuestions = currentQuestions.filter(q => !answeredIds.includes(q.id));
        
        // If no unanswered questions remain, use all questions
        if (filteredQuestions.length === 0) {
          filteredQuestions = [...currentQuestions];
        }
        
        filteredQuestions = filteredQuestions.sort(() => Math.random() - 0.5);
    }
    
    if (filteredQuestions.length === 0) {
      filteredQuestions = [...currentQuestions].sort(() => Math.random() - 0.5);
    }
    
    return filteredQuestions.slice(0, 10);
  };

  // Reset session data
  const resetSession = () => {
    setSessionData({
      history: [],
      attempted: 0,
      correct: 0
    });
  };

  // Export session state to clipboard - simplified format
  const exportState = async () => {
    const stateToExport = {
      ...sessionData,
      timestamp: new Date().toISOString()
    };
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(stateToExport, null, 2));
      alert('✅ Session state copied to clipboard!');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = JSON.stringify(stateToExport, null, 2);
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('✅ Session state copied to clipboard!');
    }
  };

  // Import session state - simplified format
  const importSessionState = (stateString) => {
    try {
      const parsedState = JSON.parse(stateString.trim());
      
      if (!Array.isArray(parsedState.history) ||
          typeof parsedState.attempted !== 'number' ||
          typeof parsedState.correct !== 'number') {
        throw new Error('Invalid state format');
      }

      setSessionData({
        history: parsedState.history,
        attempted: parsedState.attempted,
        correct: parsedState.correct
      });
      setImportStateText('');
      setShowImportBox(false);
      alert('✅ Session state restored successfully!');
      
    } catch (err) {
      alert('❌ Invalid state data. Please make sure you copied the complete state.');
    }
  };

  // Export questions - simplified format
  const exportQuestions = async () => {
    const questionSet = {
      questions: currentQuestions,
      timestamp: new Date().toISOString()
    };
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(questionSet, null, 2));
      alert('✅ Question set copied to clipboard!');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = JSON.stringify(questionSet, null, 2);
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('✅ Question set copied to clipboard!');
    }
  };

  // Import question set - simplified format
  const importQuestionSet = (questionsString) => {
    if (!questionsString || !questionsString.trim()) {
      alert('❌ No data to import.');
      return;
    }

    try {
      const parsedData = JSON.parse(questionsString.trim());
      const questions = parsedData.questions || [];
      
      const requiredFields = ['id', 'question', 'options', 'correct', 'explanation', 'category'];
      const validQuestions = questions.every(q => 
        requiredFields.every(field => q.hasOwnProperty(field)) &&
        Array.isArray(q.options) && q.options.length > 0 &&
        Array.isArray(q.correct) && q.correct.length > 0
      );

      if (!validQuestions) {
        throw new Error('Some questions are missing required fields');
      }

      if (questions.length === 0) {
        throw new Error('No questions found in the imported data');
      }

      setCurrentQuestions(questions);
      setQuestionsImported(true);
      setImportQuestions('');
      setShowQuestionImportBox(false);
      
      alert(`✅ Question set imported successfully! Loaded ${questions.length} questions.`);
      
    } catch (err) {
      alert(`❌ Import failed: ${err.message}`);
    }
  };

  // Get count of unanswered questions
  const getUnansweredCount = () => {
    const answeredIds = sessionData.history.map(h => h.id);
    return currentQuestions.filter(q => !answeredIds.includes(q.id)).length;
  };

  // Get count of failed questions
  const getFailedCount = () => {
    return currentQuestions.filter(q => getQuestionStatus(q.id) === 'failed').length;
  };

  // Get status of a specific question
  const getQuestionStatus = (questionId) => {
    const attempts = sessionData.history.filter(h => h.id === questionId);
    if (attempts.length === 0) return 'unanswered';
    
    const lastAttempt = attempts[attempts.length - 1];
    return lastAttempt.correct ? 'success' : 'failed';
  };

  // Get questions sorted by status
  const getSortedQuestions = () => {
    const questionsWithStatus = currentQuestions.map(q => ({
      ...q,
      status: getQuestionStatus(q.id),
      attempts: sessionData.history.filter(h => h.id === q.id).length,
      lastCorrect: sessionData.history.filter(h => h.id === q.id && h.correct).length > 0
    }));

    return questionsWithStatus.sort((a, b) => {
      const statusOrder = { 'success': 0, 'failed': 1, 'unanswered': 2 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      return a.question.localeCompare(b.question);
    });
  };

  // Navigation functions
  const showQuestionsList = () => {
    setShowDashboard(false);
    setShowQuestionList(true);
    setQuizStarted(false);
  };

  const showMainDashboard = () => {
    setShowQuestionList(false);
    setShowDashboard(true);
    setQuizStarted(false);
  };

  // Shuffle array function
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Shuffle question options and update correct indices
  const shuffleQuestionOptions = (question) => {
    if (!question || !question.options) {
      setShuffledOptions([]);
      setShuffledCorrect([]);
      return;
    }

    const optionsWithIndices = question.options.map((option, index) => ({
      option,
      originalIndex: index
    }));

    const shuffledOptionsWithIndices = shuffleArray(optionsWithIndices);
    const shuffledOpts = shuffledOptionsWithIndices.map(item => item.option);
    const indexMapping = shuffledOptionsWithIndices.map(item => item.originalIndex);

    const originalCorrect = Array.isArray(question.correct) ? question.correct : [question.correct];
    const newCorrect = originalCorrect.map(originalIndex => 
      indexMapping.findIndex(mappedIndex => mappedIndex === originalIndex)
    );

    setShuffledOptions(shuffledOpts);
    setShuffledCorrect(newCorrect);
  };

  // Start quiz
  const startQuiz = (mode) => {
    const newQuestionSet = generateQuestionSet(mode);
    setQuestionSet(newQuestionSet);
    setCurrentMode(mode);
    setCurrentQuestionIndex(0);
    setCurrentQuestion(newQuestionSet[0]);
    setQuizStarted(true);
    setShowDashboard(false);
    setSelectedAnswers([]);
    setShowResult(false);
    
    if (newQuestionSet[0]) {
      shuffleQuestionOptions(newQuestionSet[0]);
    }
  };

  // Handle answer selection
  const handleAnswerSelect = (answerIndex) => {
    const newSelectedAnswers = [...selectedAnswers];
    if (newSelectedAnswers.includes(answerIndex)) {
      newSelectedAnswers.splice(newSelectedAnswers.indexOf(answerIndex), 1);
    } else {
      newSelectedAnswers.push(answerIndex);
    }
    setSelectedAnswers(newSelectedAnswers);
  };

  // Submit answer
  const submitAnswer = () => {
    const correctAnswers = Array.isArray(shuffledCorrect) ? shuffledCorrect : [shuffledCorrect];
    const isCorrect = selectedAnswers.length === correctAnswers.length &&
                     selectedAnswers.every(ans => correctAnswers.includes(ans));

    const newHistory = [...sessionData.history, {
      id: currentQuestion.id,
      correct: isCorrect
    }];

    setSessionData({
      ...sessionData,
      history: newHistory,
      attempted: sessionData.attempted + 1,
      correct: sessionData.correct + (isCorrect ? 1 : 0)
    });

    setShowResult(true);
  };

  // Next question
  const nextQuestion = () => {
    if (currentQuestionIndex < questionSet.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      const nextQ = questionSet[nextIndex];
      setCurrentQuestionIndex(nextIndex);
      setCurrentQuestion(nextQ);
      setSelectedAnswers([]);
      setShowResult(false);
      shuffleQuestionOptions(nextQ);
    } else {
      setQuizStarted(false);
      if (showQuestionList) {
        setShowDashboard(false);
        setShowQuestionList(true);
      } else {
        setShowDashboard(true);
        setShowQuestionList(false);
      }
    }
  };

  // Get recommendations
  const getRecommendations = () => {
    const categoryStats = calculateCategoryStats();
    const recommendations = [];
    
    if (sessionData.attempted < 10) {
      recommendations.push("Start with Standard Practice to build familiarity with the questions.");
    } else {
      const accuracy = (sessionData.correct / sessionData.attempted) * 100;
      
      if (accuracy < 60) {
        recommendations.push("Focus on Review Mode to practice questions you've missed.");
      } else if (accuracy > 80) {
        recommendations.push("Great progress! Continue with standard practice or review specific categories.");
      }
      
      const strugglingCategories = Object.keys(categoryStats).filter(
        cat => categoryStats[cat].accuracy < 70
      );
      
      if (strugglingCategories.length > 0) {
        const categoryName = categories[strugglingCategories[0]];
        recommendations.push(`Consider focusing on ${categoryName} - it's your weakest area.`);
      }
    }
    
    return recommendations;
  };

  // Prepare chart data
  const chartData = Object.keys(calculateCategoryStats()).map(categoryKey => ({
    name: categories[categoryKey].replace(' ', '\n'),
    accuracy: Math.round(calculateCategoryStats()[categoryKey].accuracy),
    attempted: calculateCategoryStats()[categoryKey].attempted
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Network+ Quiz</h1>
          <p className="text-blue-200">Master your multiple choice questions with smart practice</p>
          
          {/* Navigation */}
          <div className="flex justify-center space-x-4 mt-4">
            <button
              onClick={showMainDashboard}
              className={`px-4 py-2 rounded-lg transition-all ${
                showDashboard 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={showQuestionsList}
              className={`px-4 py-2 rounded-lg transition-all ${
                showQuestionList 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              📋 Question List ({currentQuestions.length})
            </button>
          </div>
        </div>

        {showDashboard && (
          <div className="space-y-6">
            {/* Performance Overview */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4">📊 Performance Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-600/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-white">
                    {sessionData.attempted}
                  </div>
                  <div className="text-blue-200">Questions Attempted</div>
                </div>
                <div className="bg-green-600/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-white">
                    {sessionData.attempted > 0 ? 
                      Math.round((sessionData.correct / sessionData.attempted) * 100) : 0}%
                  </div>
                  <div className="text-green-200">Overall Accuracy</div>
                </div>
                <div className="bg-purple-600/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-white">
                    {currentQuestions.length}
                  </div>
                  <div className="text-purple-200">Total Questions</div>
                </div>
              </div>

              {/* Category Performance Chart */}
              {chartData.length > 0 && (
                <div className="bg-white/5 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Category Performance</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis 
                        dataKey="name" 
                        stroke="rgba(255,255,255,0.7)"
                        fontSize={10}
                      />
                      <YAxis stroke="rgba(255,255,255,0.7)" />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'rgba(0,0,0,0.8)',
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white'
                        }}
                      />
                      <Bar dataKey="accuracy" fill="#3b82f6" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Question Set Management */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex flex-col space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">📝 Question Set Management</h2>
                  <p className="text-white/80 text-sm">
                    Export current questions or import new question sets (resets progress)
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={exportQuestions}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>📤</span>
                    <span>Export Questions</span>
                  </button>
                  
                  <button
                    onClick={() => setShowQuestionImportBox(!showQuestionImportBox)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>📥</span>
                    <span>Import Questions</span>
                  </button>
                </div>

                {showQuestionImportBox && (
                  <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/20">
                    <h3 className="text-white font-semibold mb-2">Paste your question set JSON:</h3>
                    <p className="text-white/60 text-sm mb-3">⚠️ This will replace all current questions and reset your progress!</p>
                    <textarea
                      value={importQuestions}
                      onChange={(e) => setImportQuestions(e.target.value)}
                      placeholder="Paste the exported question set JSON here..."
                      className="w-full h-32 p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-blue-400 focus:outline-none resize-none text-sm font-mono"
                    />
                    <div className="flex space-x-2 mt-3">
                      <button
                        onClick={() => importQuestionSet(importQuestions)}
                        disabled={!importQuestions.trim()}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Import & Replace
                      </button>
                      <button
                        onClick={() => {
                          setShowQuestionImportBox(false);
                          setImportQuestions('');
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Session Controls */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex flex-col space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">🔄 Session Controls</h2>
                  <div className="space-y-1 text-white/80 text-sm">
                    <p>{getUnansweredCount()} of {currentQuestions.length} questions remaining</p>
                  </div>
                  {getUnansweredCount() === 0 && (
                    <p className="text-yellow-300 text-sm mt-2">
                      ✨ All questions answered! Reset to practice again.
                    </p>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={resetSession}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>🔄</span>
                    <span>Reset Session</span>
                  </button>
                  
                  <button
                    onClick={exportState}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>📋</span>
                    <span>Copy State</span>
                  </button>
                  
                  <button
                    onClick={() => setShowImportBox(!showImportBox)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>📥</span>
                    <span>Load State</span>
                  </button>
                </div>

                {showImportBox && (
                  <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/20">
                    <h3 className="text-white font-semibold mb-2">Paste your saved session state:</h3>
                    <textarea
                      value={importStateText}
                      onChange={(e) => setImportStateText(e.target.value)}
                      placeholder="Paste the copied state data here..."
                      className="w-full h-32 p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-blue-400 focus:outline-none resize-none text-sm font-mono"
                    />
                    <div className="flex space-x-2 mt-3">
                      <button
                        onClick={() => importSessionState(importStateText)}
                        disabled={!importStateText.trim()}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Import
                      </button>
                      <button
                        onClick={() => {
                          setShowImportBox(false);
                          setImportStateText('');
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Smart Recommendations */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4">💡 Smart Recommendations</h2>
              <div className="space-y-2">
                {getRecommendations().map((rec, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-white/90">{rec}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quiz Modes */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4">🎮 Quiz Modes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => startQuiz('standard')}
                  disabled={getUnansweredCount() === 0}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white p-4 rounded-lg transition-all transform hover:scale-105"
                >
                  <div className="text-lg font-semibold">📚 Standard Practice</div>
                  <div className="text-sm opacity-90">
                    {getUnansweredCount() > 0 
                      ? `${getUnansweredCount()} questions available`
                      : 'All questions completed - reset to continue'
                    }
                  </div>
                  <div className="text-xs opacity-75 mt-1">
                    Practice all questions
                  </div>
                </button>
                
                <button
                  onClick={() => startQuiz('review')}
                  disabled={getFailedCount() === 0}
                  className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white p-4 rounded-lg transition-all transform hover:scale-105"
                >
                  <div className="text-lg font-semibold">🔄 Review Mode</div>
                  <div className="text-sm opacity-90">
                    {getFailedCount() > 0 
                      ? `${getFailedCount()} failed questions to review`
                      : 'No failed questions to review'
                    }
                  </div>
                  <div className="text-xs opacity-75 mt-1">
                    Focus on questions you got wrong
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {showQuestionList && (
          <div className="space-y-6">
            {/* Question List Header */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">📋 All Questions Overview</h2>
                  <p className="text-white/80">
                    Track your progress across all {currentQuestions.length} questions
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-white">Correct</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-white">Incorrect</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                    <span className="text-white">Unanswered</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {getSortedQuestions().map((question, index) => {
                  const statusColors = {
                    'success': 'bg-green-500/20 border-green-400',
                    'failed': 'bg-red-500/20 border-red-400',
                    'unanswered': 'bg-gray-500/20 border-gray-400'
                  };
                  
                  const statusIcons = {
                    'success': '✅',
                    'failed': '❌',
                    'unanswered': '❔'
                  };

                  return (
                    <div
                      key={question.id}
                      className={`p-4 rounded-lg border transition-all hover:bg-white/5 ${statusColors[question.status]}`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="text-2xl flex-shrink-0">
                          {statusIcons[question.status]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-blue-300 bg-blue-600/30 px-2 py-1 rounded">
                              {categories[question.category]}
                            </span>
                            {question.attempts > 0 && (
                              <span className="text-xs text-white/60">
                                {question.attempts} attempt{question.attempts !== 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                          <p className="text-white font-medium mb-1 leading-tight">
                            {question.question}
                          </p>
                          <div className="text-xs text-white/60">
                            ID: {question.id}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {quizStarted && currentQuestion && (
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
            {/* Quiz Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="text-white">
                <span className="text-lg font-semibold">
                  Question {currentQuestionIndex + 1} of {questionSet.length}
                </span>
                <div className="text-sm opacity-75 capitalize">
                  {currentMode === 'standard' ? 'Standard Practice' :
                   currentMode === 'review' ? 'Review Mode' :
                   `${currentMode} Mode`}
                </div>
              </div>
              <button
                onClick={() => {
                  setQuizStarted(false);
                  if (showQuestionList) {
                    setShowDashboard(false);
                    setShowQuestionList(true);
                  } else {
                    setShowDashboard(true);
                    setShowQuestionList(false);
                  }
                }}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
              >
                Exit Quiz
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/20 rounded-full h-2 mb-6">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / questionSet.length) * 100}%` }}
              ></div>
            </div>

            {/* Question */}
            <div className="mb-6">
              <div className="bg-white/5 rounded-lg p-4 mb-4">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {currentQuestion.question}
                </h3>
                <div className="text-sm text-blue-200">
                  Category: {categories[currentQuestion.category]}
                </div>
              </div>

              {/* Multiple Choice Options */}
              <div className="space-y-2">
                {shuffledOptions.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                    className={`w-full p-3 rounded-lg text-left transition-all ${
                      selectedAnswers.includes(index)
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    } ${showResult && shuffledCorrect.includes(index) 
                        ? 'bg-green-600' 
                        : showResult && selectedAnswers.includes(index) && !shuffledCorrect.includes(index)
                        ? 'bg-red-600'
                        : ''
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit/Next Button */}
            {!showResult ? (
              <button
                onClick={submitAnswer}
                disabled={selectedAnswers.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold"
              >
                Submit Answer
              </button>
            ) : (
              <div className="space-y-4">
                {/* Result */}
                <div className={`p-4 rounded-lg ${
                  sessionData.history[sessionData.history.length - 1]?.correct 
                    ? 'bg-green-600/30 border border-green-400' 
                    : 'bg-red-600/30 border border-red-400'
                }`}>
                  <div className="text-white font-semibold text-lg">
                    {sessionData.history[sessionData.history.length - 1]?.correct 
                      ? '✅ Correct!' 
                      : '❌ Incorrect'
                    }
                  </div>
                  <div className="text-white/90 mt-2">
                    {currentQuestion.explanation}
                  </div>
                </div>

                <button
                  onClick={nextQuestion}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold"
                >
                  {currentQuestionIndex < questionSet.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkPlusQuiz;
