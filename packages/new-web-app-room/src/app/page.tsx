'use client';

import { useEffect, useState, useCallback } from 'react';

const reindeer = [
  { name: 'Dasher', emoji: '🦌', color: 'text-amber-400' },
  { name: 'Dancer', emoji: '🦌', color: 'text-pink-400' },
  { name: 'Prancer', emoji: '🦌', color: 'text-purple-400' },
  { name: 'Vixen', emoji: '🦌', color: 'text-green-400' },
  { name: 'Comet', emoji: '🦌', color: 'text-blue-400' },
  { name: 'Cupid', emoji: '🦌', color: 'text-red-400' },
  { name: 'Donner', emoji: '🦌', color: 'text-orange-400' },
  { name: 'Blitzen', emoji: '🦌', color: 'text-yellow-400' },
  { name: 'Rudolph', emoji: '🔴', color: 'text-red-500' }
];

export default function ReindeerReactionGame() {
  const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameOver'
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentReindeer, setCurrentReindeer] = useState('');
  const [visibleReindeer, setVisibleReindeer] = useState(reindeer.slice(0, 4));
  const [timeLeft, setTimeLeft] = useState(3000);
  const [level, setLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [showFeedback, setShowFeedback] = useState('');

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setLives(3);
    setLevel(1);
    setCombo(0);
    setVisibleReindeer(reindeer.slice(0, 4));
    callNextReindeer();
  };

  const callNextReindeer = useCallback(() => {
    if (gameState !== 'playing') return;
    
    const availableReindeer = visibleReindeer;
    const randomReindeer = availableReindeer[Math.floor(Math.random() * availableReindeer.length)];
    setCurrentReindeer(randomReindeer.name);
    
    // Adjust time based on level
    const baseTime = Math.max(1500, 3000 - (level - 1) * 200);
    setTimeLeft(baseTime);
  }, [gameState, visibleReindeer, level]);

  const handleReindeerClick = (clickedName: string) => {
    if (gameState !== 'playing' || !currentReindeer) return;

    if (clickedName === currentReindeer) {
      // Correct!
      const points = 10 + (combo * 2);
      setScore(prev => prev + points);
      setCombo(prev => prev + 1);
      setShowFeedback('🎉 Correct!');
      
      // Level up every 5 correct answers
      if ((score + points) % 50 === 0 && level < 9) {
        setLevel(prev => prev + 1);
        setVisibleReindeer(reindeer.slice(0, Math.min(4 + Math.floor(level / 2), 9)));
      }
      
      setTimeout(() => {
        setShowFeedback('');
        callNextReindeer();
      }, 500);
    } else {
      // Wrong!
      setLives(prev => prev - 1);
      setCombo(0);
      setShowFeedback('❌ Wrong!');
      
      setTimeout(() => {
        setShowFeedback('');
        if (lives <= 1) {
          setGameState('gameOver');
        } else {
          callNextReindeer();
        }
      }, 800);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing' || !currentReindeer) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 100) {
          // Time's up!
          setLives(current => current - 1);
          setCombo(0);
          setShowFeedback('⏰ Too slow!');
          
          setTimeout(() => {
            setShowFeedback('');
            if (lives <= 1) {
              setGameState('gameOver');
            } else {
              callNextReindeer();
            }
          }, 800);
          
          return 0;
        }
        return prev - 50;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [gameState, currentReindeer, lives, callNextReindeer]);

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 text-white flex flex-col items-center justify-center p-6">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold mb-4 text-red-400">🎅</h1>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Reindeer Reaction</h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-200">
            Santa calls out reindeer names - tap the right one fast!
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-8">
          {reindeer.slice(0, 6).map((deer) => (
            <div key={deer.name} className="text-center">
              <div className="text-4xl mb-2">{deer.emoji}</div>
              <div className={`text-sm ${deer.color}`}>{deer.name}</div>
            </div>
          ))}
        </div>
        
        <button
          onClick={startGame}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-full text-xl transition-colors"
        >
          🎮 Start Game
        </button>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-900 via-red-800 to-red-900 text-white flex flex-col items-center justify-center p-6">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold mb-4">🎄</h1>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Game Over!</h1>
          <p className="text-2xl mb-4">Final Score: <span className="text-yellow-400 font-bold">{score}</span></p>
          <p className="text-xl mb-8 text-red-200">
            {score >= 100 ? "🏆 Santa's Helper!" : score >= 50 ? "🎁 Nice job!" : "🎅 Keep practicing!"}
          </p>
        </div>
        
        <button
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-full text-xl transition-colors mr-4"
        >
          🔄 Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 via-green-800 to-green-900 text-white p-4">
      {/* Falling snow effect */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute text-white opacity-70 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              fontSize: `${Math.random() * 10 + 10}px`
            }}
          >
            ❄️
          </div>
        ))}
      </div>

      {/* Game UI */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-xl">
            Score: <span className="text-yellow-400 font-bold">{score}</span>
            {combo > 1 && <span className="text-orange-400 ml-2">🔥 {combo}x</span>}
          </div>
          <div className="text-xl">
            Level: <span className="text-blue-400 font-bold">{level}</span>
          </div>
          <div className="text-xl">
            Lives: <span className="text-red-400">{Array(lives).fill('❤️').join('')}</span>
          </div>
        </div>

        {/* Santa's Call */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎅</div>
          <div className="text-2xl md:text-4xl font-bold mb-4">
            {currentReindeer ? `"${currentReindeer}!"` : 'Get Ready...'}
          </div>
          
          {/* Timer Bar */}
          {currentReindeer && (
            <div className="w-full max-w-md mx-auto bg-gray-700 rounded-full h-4 mb-4">
              <div
                className="bg-red-500 h-4 rounded-full transition-all duration-75 ease-linear"
                style={{ width: `${(timeLeft / 3000) * 100}%` }}
              />
            </div>
          )}
          
          {/* Feedback */}
          {showFeedback && (
            <div className="text-3xl font-bold animate-bounce">
              {showFeedback}
            </div>
          )}
        </div>

        {/* Reindeer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {visibleReindeer.map((deer) => (
            <button
              key={deer.name}
              onClick={() => handleReindeerClick(deer.name)}
              className={`
                bg-white/10 hover:bg-white/20 rounded-xl p-6 transition-all duration-200
                transform hover:scale-105 active:scale-95
                ${currentReindeer === deer.name ? 'ring-4 ring-yellow-400 animate-pulse' : ''}
              `}
            >
              <div className="text-6xl mb-2">{deer.emoji}</div>
              <div className={`text-xl font-bold ${deer.color}`}>
                {deer.name}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

