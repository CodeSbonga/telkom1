import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface GameScore {
  id: number;
  username: string;
  game_type: string;
  score: number;
  level: number;
  completed_at: string;
}

const StudentGame: React.FC<{ user: User }> = ({ user }) => {
  const [currentGame, setCurrentGame] = useState<'puzzle' | 'memory' | null>(null);
  const [gameScore, setGameScore] = useState(0);
  const [gameLevel, setGameLevel] = useState(1);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [scores, setScores] = useState<GameScore[]>([]);
  const [puzzlePieces, setPuzzlePieces] = useState<number[]>([]);
  const [memoryCards, setMemoryCards] = useState<{ id: number; value: string; flipped: boolean; matched: boolean }[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);

  useEffect(() => {
    fetchScores();
  }, []);

  const fetchScores = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/game-scores');
      setScores(response.data);
    } catch (error) {
      console.error('Error fetching scores:', error);
    }
  };

  const saveScore = async (gameType: string, score: number, level: number) => {
    try {
      await axios.post('http://localhost:5000/api/game-score', {
        game_type: gameType,
        score: score,
        level: level
      });
      fetchScores();
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const startPuzzleGame = () => {
    setCurrentGame('puzzle');
    setGameScore(0);
    setGameLevel(1);
    setGameCompleted(false);
    // Create a simple number puzzle
    const numbers = Array.from({ length: 9 }, (_, i) => i + 1);
    setPuzzlePieces(numbers.sort(() => Math.random() - 0.5));
  };

  const startMemoryGame = () => {
    setCurrentGame('memory');
    setGameScore(0);
    setGameLevel(1);
    setGameCompleted(false);
    setFlippedCards([]);
    
    // Create memory cards with emojis
    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    const cards = [...emojis, ...emojis].map((emoji, index) => ({
      id: index,
      value: emoji,
      flipped: false,
      matched: false
    }));
    setMemoryCards(cards.sort(() => Math.random() - 0.5));
  };

  const handlePuzzleMove = (index: number) => {
    const newPieces = [...puzzlePieces];
    const emptyIndex = newPieces.indexOf(9);
    const clickedIndex = index;

    // Check if the clicked piece is adjacent to the empty space
    const isAdjacent = Math.abs(clickedIndex - emptyIndex) === 1 || 
                      Math.abs(clickedIndex - emptyIndex) === 3;

    if (isAdjacent) {
      // Swap the pieces
      [newPieces[clickedIndex], newPieces[emptyIndex]] = [newPieces[emptyIndex], newPieces[clickedIndex]];
      setPuzzlePieces(newPieces);
      setGameScore(gameScore + 10);

      // Check if puzzle is solved
      const isSolved = newPieces.every((piece, index) => piece === index + 1);
      if (isSolved) {
        setGameCompleted(true);
        saveScore('puzzle', gameScore + 10, gameLevel);
      }
    }
  };

  const handleMemoryCardClick = (index: number) => {
    if (flippedCards.length >= 2 || memoryCards[index].flipped || memoryCards[index].matched) {
      return;
    }

    const newFlippedCards = [...flippedCards, index];
    setFlippedCards(newFlippedCards);

    const newMemoryCards = [...memoryCards];
    newMemoryCards[index].flipped = true;
    setMemoryCards(newMemoryCards);

    if (newFlippedCards.length === 2) {
      const [firstIndex, secondIndex] = newFlippedCards;
      const firstCard = memoryCards[firstIndex];
      const secondCard = memoryCards[secondIndex];

      if (firstCard.value === secondCard.value) {
        // Match found
        newMemoryCards[firstIndex].matched = true;
        newMemoryCards[secondIndex].matched = true;
        setGameScore(gameScore + 20);
        setFlippedCards([]);

        // Check if all cards are matched
        const allMatched = newMemoryCards.every(card => card.matched);
        if (allMatched) {
          setGameCompleted(true);
          saveScore('memory', gameScore + 20, gameLevel);
        }
      } else {
        // No match, flip cards back after a delay
        setTimeout(() => {
          newMemoryCards[firstIndex].flipped = false;
          newMemoryCards[secondIndex].flipped = false;
          setMemoryCards(newMemoryCards);
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const resetGame = () => {
    setCurrentGame(null);
    setGameScore(0);
    setGameLevel(1);
    setGameCompleted(false);
    setPuzzlePieces([]);
    setMemoryCards([]);
    setFlippedCards([]);
  };

  if (currentGame === 'puzzle') {
    return (
      <div className="telkom-card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Number Puzzle Game</h2>
          <div className="text-right">
            <p className="text-sm text-gray-600">Score: <span className="font-semibold">{gameScore}</span></p>
            <p className="text-sm text-gray-600">Level: <span className="font-semibold">{gameLevel}</span></p>
          </div>
        </div>

        {gameCompleted ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">Congratulations!</h3>
            <p className="text-gray-600 mb-4">You solved the puzzle!</p>
            <p className="text-lg font-semibold text-telkom-blue mb-6">Final Score: {gameScore}</p>
            <div className="space-x-4">
              <button onClick={resetGame} className="telkom-button-secondary">
                Back to Games
              </button>
              <button onClick={startPuzzleGame} className="telkom-button">
                Play Again
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-gray-600 mb-6">
              Move the numbers to arrange them in order from 1 to 8. Click on a number next to the empty space to move it.
            </p>
            <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto mb-6">
              {puzzlePieces.map((piece, index) => (
                <button
                  key={index}
                  onClick={() => handlePuzzleMove(index)}
                  className={`w-16 h-16 text-xl font-bold rounded-lg border-2 transition-colors duration-200 ${
                    piece === 9 
                      ? 'bg-gray-200 border-gray-300' 
                      : 'bg-telkom-blue text-white border-telkom-blue hover:bg-telkom-dark-blue'
                  }`}
                >
                  {piece === 9 ? '' : piece}
                </button>
              ))}
            </div>
            <div className="text-center">
              <button onClick={resetGame} className="telkom-button-secondary">
                Back to Games
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentGame === 'memory') {
    return (
      <div className="telkom-card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Memory Game</h2>
          <div className="text-right">
            <p className="text-sm text-gray-600">Score: <span className="font-semibold">{gameScore}</span></p>
            <p className="text-sm text-gray-600">Level: <span className="font-semibold">{gameLevel}</span></p>
          </div>
        </div>

        {gameCompleted ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">Well Done!</h3>
            <p className="text-gray-600 mb-4">You matched all the pairs!</p>
            <p className="text-lg font-semibold text-telkom-blue mb-6">Final Score: {gameScore}</p>
            <div className="space-x-4">
              <button onClick={resetGame} className="telkom-button-secondary">
                Back to Games
              </button>
              <button onClick={startMemoryGame} className="telkom-button">
                Play Again
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-gray-600 mb-6">
              Find matching pairs of animals. Click on two cards to flip them and see if they match!
            </p>
            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto mb-6">
              {memoryCards.map((card, index) => (
                <button
                  key={index}
                  onClick={() => handleMemoryCardClick(index)}
                  className={`w-16 h-16 text-2xl rounded-lg border-2 transition-colors duration-200 ${
                    card.flipped || card.matched
                      ? 'bg-white border-telkom-blue'
                      : 'bg-telkom-blue border-telkom-blue hover:bg-telkom-dark-blue'
                  }`}
                >
                  {card.flipped || card.matched ? card.value : '?'}
                </button>
              ))}
            </div>
            <div className="text-center">
              <button onClick={resetGame} className="telkom-button-secondary">
                Back to Games
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="telkom-card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Educational Games</h2>
        <p className="text-telkom-dark-gray mb-6">
          Play fun educational games that help develop problem-solving and memory skills!
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="border border-gray-200 rounded-lg p-6 hover:border-telkom-blue transition-colors duration-200">
            <div className="text-center">
              <div className="text-4xl mb-4">🧩</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Number Puzzle</h3>
              <p className="text-telkom-dark-gray mb-4">
                Arrange numbers in order by sliding pieces. Great for logical thinking!
              </p>
              <button onClick={startPuzzleGame} className="telkom-button">
                Play Puzzle Game
              </button>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 hover:border-telkom-blue transition-colors duration-200">
            <div className="text-center">
              <div className="text-4xl mb-4">🧠</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Memory Game</h3>
              <p className="text-telkom-dark-gray mb-4">
                Find matching pairs of animals. Improves memory and concentration!
              </p>
              <button onClick={startMemoryGame} className="telkom-button">
                Play Memory Game
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="telkom-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Scores</h3>
        {scores.length === 0 ? (
          <p className="text-telkom-dark-gray py-4">No scores yet. Play a game to see your scores here!</p>
        ) : (
          <div className="space-y-3">
            {scores.slice(0, 10).map((score) => (
              <div key={score.id} className="flex items-center justify-between py-2 border-b border-gray-200">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-telkom-blue rounded-full flex items-center justify-center mr-3">
                    <span className="text-white text-sm font-semibold">
                      {score.game_type === 'puzzle' ? '🧩' : '🧠'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{score.username}</p>
                    <p className="text-sm text-telkom-dark-gray">
                      {score.game_type} - Level {score.level}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-telkom-blue">{score.score} points</p>
                  <p className="text-xs text-telkom-dark-gray">
                    {new Date(score.completed_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentGame;