import React from 'react';

// Helper function to map piece characters to Unicode chess symbols
const getPieceUnicode = (piece) => {
  const pieceMap = {
    K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", // White pieces
    k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟", // Black pieces
  };
  return pieceMap[piece] || '';
};

// Chessboard component
const GameThumbnail = ({ fen }) => {
  // Parse the FEN string
  const rows = fen.split(" ")[0].split("/");

  // Create the chessboard squares
  const createBoard = () => {
    const board = [];
    for (let row = 0; row < 8; row++) {
      const squares = [];
      let squareIndex = 0;
      for (let col = 0; col < 8; col++) {
        // Get the piece for this square based on the FEN
        const char = rows[row][squareIndex];
        if (parseInt(char)) {
          // If the character is a number, it indicates empty squares
          squareIndex += parseInt(char);
          squares.push('');
        } else {
          squares.push(char);
          squareIndex++;
        }
      }
      board.push(squares);
    }
    return board;
  };

  const board = createBoard();

  const boardSize = 100; // Adjust this to 100x100 thumbnail
  const cellSize = boardSize / 8; // Each square should be 12.5px in size for a 100x100 board
  const pieceSize = cellSize * 0.7; // Adjust piece size relative to cell size

  // Render the board as a grid of squares
  return (
    <div
      style={{
        width: `${boardSize}px`,
        height: `${boardSize}px`,
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        gridTemplateRows: 'repeat(8, 1fr)',
        border: '1px solid #000',
      }}
    >
      {board.map((row, rowIndex) =>
        row.map((square, colIndex) => {
          const isDark = (rowIndex + colIndex) % 2 === 1; // Alternate dark and light squares
          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              style={{
                backgroundColor: isDark ? '#c7aeff' : '#f1f1f1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: `${pieceSize}px`, // Dynamically adjust font size
                padding: 0, // Padding 0 for a more precise fit
              }}
            >
              {square ? getPieceUnicode(square) : ''}
            </div>
          );
        })
      )}
    </div>
  );
};

export default GameThumbnail;
