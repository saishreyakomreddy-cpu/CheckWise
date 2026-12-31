import React, { useState } from 'react';

// Chess piece unicode characters
const pieces = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟︎'
};

// Initial board setup in FEN notation
const initialPosition = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

// Convert algebraic notation to array indices
const algebraicToIndex = (square) => {
  const file = square.charCodeAt(0) - 97; // 'a' -> 0
  const rank = 8 - parseInt(square[1]); // '1' -> 7
  return [rank, file];
};

// Convert array indices to algebraic notation
const indexToAlgebraic = (rank, file) => {
  const fileChar = String.fromCharCode(97 + file);
  const rankNum = 8 - rank;
  return `${fileChar}${rankNum}`;
};

const ChessBoard = ({ onMove, className }) => {
  // Convert FEN string to 2D array
  const fenToBoard = (fen) => {
    const board = [];
    const rows = fen.split('/');
    
    for (let row of rows) {
      const boardRow = [];
      for (let char of row) {
        if (isNaN(char)) {
          boardRow.push(char);
        } else {
          for (let i = 0; i < parseInt(char); i++) {
            boardRow.push('');
          }
        }
      }
      board.push(boardRow);
    }
    return board;
  };

  const [board, setBoard] = useState(fenToBoard(initialPosition));
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);

  // Basic move validation (can be expanded)
  const getValidMoves = (piece, rank, file) => {
    // This is a simplified version - you'd want to add proper chess rules
    const moves = [];
    
    // Example: pawns can move forward one square
    if (piece === 'P' && rank > 0) {
      moves.push([rank - 1, file]);
      // First move can be two squares
      if (rank === 6) moves.push([rank - 2, file]);
    }
    if (piece === 'p' && rank < 7) {
      moves.push([rank + 1, file]);
      if (rank === 1) moves.push([rank + 2, file]);
    }
    
    return moves;
  };

  const handleSquareClick = (rank, file) => {
    if (selectedSquare) {
      // If a square is already selected, try to move
      const [fromRank, fromFile] = selectedSquare;
      const move = {
        from: indexToAlgebraic(fromRank, fromFile),
        to: indexToAlgebraic(rank, file),
        piece: board[fromRank][fromFile]
      };

      // Check if move is valid
      const isValidMove = validMoves.some(([r, f]) => r === rank && f === file);
      
      if (isValidMove) {
        // Make the move
        const newBoard = board.map(row => [...row]);
        newBoard[rank][file] = board[fromRank][fromFile];
        newBoard[fromRank][fromFile] = '';
        setBoard(newBoard);
        
        if (onMove) onMove(move);
      }

      // Reset selection
      setSelectedSquare(null);
      setValidMoves([]);
    } else {
      // If no square is selected and there's a piece, select it
      if (board[rank][file]) {
        setSelectedSquare([rank, file]);
        setValidMoves(getValidMoves(board[rank][file], rank, file));
      }
    }
  };

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <div className={`relative ${className}`}>
      <div className="grid grid-cols-8 grid-rows-8 h-full w-full bg-white">
        {board.map((row, i) => (
          row.map((piece, j) => {
            const isSelected = selectedSquare && selectedSquare[0] === i && selectedSquare[1] === j;
            const isValidMove = validMoves.some(([r, f]) => r === i && f === j);
            
            return (
              <div 
                key={`${i}-${j}`}
                onClick={() => handleSquareClick(i, j)}
                className={`
                  flex items-center justify-center text-4xl cursor-pointer
                  ${(i + j) % 2 === 0 ? 'bg-gray-200' : 'bg-gray-400'}
                  ${isSelected ? 'bg-purple-300' : ''}
                  ${isValidMove ? 'bg-purple-200' : ''}
                  hover:bg-purple-200 transition-colors
                `}
              >
                {piece && pieces[piece]}
              </div>
            );
          })
        ))}
      </div>
      
      {/* Rank labels */}
      <div className="absolute left-0 top-0 bottom-0 -ml-6 flex flex-col justify-around">
        {ranks.map(rank => (
          <span key={rank} className="text-xs text-gray-500">{rank}</span>
        ))}
      </div>
      
      {/* File labels */}
      <div className="absolute left-0 right-0 bottom-0 -mb-6 flex justify-around">
        {files.map(file => (
          <span key={file} className="text-xs text-gray-500">{file}</span>
        ))}
      </div>
    </div>
  );
};

export default ChessBoard;