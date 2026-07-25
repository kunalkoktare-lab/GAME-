import { useEffect, useMemo, useState } from 'react';

type Question = {
  id: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  difficulty: string;
  type: string;
};

const subjects = [
  { name: 'Mathematics', emoji: '🧮', level: 1, progress: 78 },
  { name: 'Science', emoji: '🔬', level: 2, progress: 64 },
  { name: 'Coding', emoji: '💻', level: 3, progress: 81 },
  { name: 'History', emoji: '🏛', level: 1, progress: 57 },
];

const fallbackQuestions: Question[] = [
  {
    id: 'demo-1',
    question: 'What is 7 + 5?',
    choices: ['10', '11', '12', '13'],
    answer: '12',
    explanation: 'Seven plus five equals twelve.',
    difficulty: 'easy',
    type: 'mcq',
  },
  {
    id: 'demo-2',
    question: 'Which planet is known as the Red Planet?',
    choices: ['Venus', 'Mars', 'Mercury', 'Jupiter'],
    answer: 'Mars',
    explanation: 'Mars is often called the Red Planet because of its reddish color.',
    difficulty: 'easy',
    type: 'mcq',
  },
  {
    id: 'demo-3',
    question: 'True or False: Water freezes at 0°C.',
    choices: ['True', 'False'],
    answer: 'True',
    explanation: 'Water freezes at 0 degrees Celsius under normal conditions.',
    difficulty: 'easy',
    type: 'truefalse',
  },
];

function App() {
  const [username] = useState('Aarav');
  const [age] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [status, setStatus] = useState('Loading quiz...');

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/quiz/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ age, level: 1, previousScore: 0.8, subject: 'math' })
        });

        if (!response.ok) {
          throw new Error('Backend unavailable');
        }

        const data = await response.json();
        if (Array.isArray(data.questions) && data.questions.length) {
          setQuestions(data.questions);
          setStatus('Connected to the quiz engine.');
          return;
        }

        throw new Error('No quiz questions returned');
      } catch {
        setQuestions(fallbackQuestions);
        setStatus('Demo mode: showing sample questions while the live API is unavailable.');
      }
    };

    loadQuestions();
  }, [age]);

  const currentQuestion = questions[index];
  const percentage = useMemo(() => (questions.length ? Math.round((score / questions.length) * 100) : 0), [questions.length, score]);

  const answerQuestion = (choice: string) => {
    if (!currentQuestion) return;
    setSelected(choice);
    if (choice === currentQuestion.answer) {
      setScore((prev) => prev + 1);
    }
    setTimeout(() => {
      if (index + 1 < questions.length) {
        setIndex((prev) => prev + 1);
        setSelected(null);
      } else {
        setShowResult(true);
      }
    }, 700);
  };

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">Little Lingo</p>
          <h1>Hello, {username}!</h1>
          <p>Learn, play, grow with AI-powered quizzes and coding adventures.</p>
        </div>
        <div className="stats-pill">
          <div>⭐ XP {1250}</div>
          <div>🪙 Coins {320}</div>
          <div>🔥 Streak 7</div>
        </div>
      </header>

      <section className="subject-grid">
        {subjects.map((subject) => (
          <div key={subject.name} className="subject-card">
            <div className="subject-icon">{subject.emoji}</div>
            <h3>{subject.name}</h3>
            <p>Level {subject.level} • {subject.progress}% done</p>
          </div>
        ))}
      </section>

      <section className="quiz-panel">
        <p className="status-text">{status}</p>
        {!showResult && currentQuestion ? (
          <>
            <div className="quiz-topline">
              <span>Question {index + 1}/{questions.length}</span>
              <span>Score {score}</span>
            </div>
            <div className="progress-bar"><div style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
            <h2>{currentQuestion.question}</h2>
            <div className="choices">
              {currentQuestion.choices.map((choice) => (
                <button key={choice} onClick={() => answerQuestion(choice)}>{choice}</button>
              ))}
            </div>
          </>
        ) : (
          <div className="result-card">
            <h2>Level Complete</h2>
            <p>You scored {score} out of {questions.length} questions.</p>
            <p>Accuracy: {percentage}%</p>
            <p>AI insight: {percentage >= 90 ? 'Outstanding! You are ready for a tougher challenge.' : 'Nice work. A little more practice will help you shine.'}</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
