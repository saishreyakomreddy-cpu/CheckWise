package com.example.CheckWise.utils;

import com.github.bhlangonijr.chesslib.Board;

import java.util.*;
import java.util.regex.*;

public class ChessSimulator {

    private static final int BOARD_SIZE = 8;
    private char[][] board;
    private List<String> uciMoves;
    private boolean isWhiteTurn;

    public ChessSimulator() {
        board = new char[BOARD_SIZE][BOARD_SIZE];
        uciMoves = new ArrayList<>();
        isWhiteTurn = true;
        initializeBoard();
    }

    public List<String> parsePGN(String pgn) {
        // Reset the simulator
        uciMoves.clear();
        initializeBoard();
        isWhiteTurn = true;

        // Remove comments and variations
        pgn = pgn.replaceAll("\\{[^}]*\\}", "");
        pgn = pgn.replaceAll("\\([^)]*\\)", "");

        // Remove header tags
        pgn = pgn.replaceAll("\\[.*\\]", "");

        // Remove result
        pgn = pgn.replaceAll("(1-0|0-1|1/2-1/2|\\*)", "");

        // Remove move numbers and extra spaces
        pgn = pgn.replaceAll("\\d+\\.\\s*", "");
        pgn = pgn.trim().replaceAll("\\s+", " ");

        // Split into moves
        String[] moves = pgn.split("\\s+");

        // Process each move
        for (String move : moves) {
            if (!move.isEmpty()) {
                makeMove(move);
            }
        }

        return getUciMoves();
    }

    private void initializeBoard() {
        // Initialize pieces
        String startPosition = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
        int rank = 0, file = 0;

        for (char c : startPosition.toCharArray()) {
            if (c == '/') {
                rank++;
                file = 0;
            } else if (Character.isDigit(c)) {
                file += Character.getNumericValue(c);
            } else {
                board[rank][file] = c;
                file++;
            }
        }
    }

    public void makeMove(String algebraicMove) {
        // Remove check/checkmate symbols and capture symbols
        algebraicMove = algebraicMove.replaceAll("[+#x]", "");

        // Handle castling
        if (algebraicMove.equals("O-O")) {
            handleCastling(true);
            return;
        } else if (algebraicMove.equals("O-O-O")) {
            handleCastling(false);
            return;
        }

        // Parse the move
        int targetRank = Character.getNumericValue(algebraicMove.charAt(algebraicMove.length() - 1));
        char targetFile = algebraicMove.charAt(algebraicMove.length() - 2);
        char piece = Character.isUpperCase(algebraicMove.charAt(0)) ?
                algebraicMove.charAt(0) : 'P';

        // Find source square
        int[] source = findPieceSource(piece, targetFile, targetRank, algebraicMove);

        // Convert to UCI notation (e.g., "e2e4")
        String uciMove = String.format("%c%d%c%d",
                (char)('a' + source[1]), 8 - source[0],
                targetFile, targetRank);

        // Update board and add move to list
        updateBoard(source[0], source[1], 8 - targetRank, targetFile - 'a');
        uciMoves.add(uciMove);
        isWhiteTurn = !isWhiteTurn;
    }

    private void handleCastling(boolean kingSide) {
        int rank = isWhiteTurn ? 7 : 0;
        if (kingSide) {
            // Move king
            updateBoard(rank, 4, rank, 6);
            // Move rook
            updateBoard(rank, 7, rank, 5);
            uciMoves.add(isWhiteTurn ? "e1g1" : "e8g8");
        } else {
            // Move king
            updateBoard(rank, 4, rank, 2);
            // Move rook
            updateBoard(rank, 0, rank, 3);
            uciMoves.add(isWhiteTurn ? "e1c1" : "e8c8");
        }
        isWhiteTurn = !isWhiteTurn;
    }

    private int[] findPieceSource(char piece, char targetFile, int targetRank, String algebraicMove) {
        char specificFile = '\0';
        int specificRank = -1;

        // Check if move has disambiguation
        for (char c : algebraicMove.toCharArray()) {
            if (c >= 'a' && c <= 'h' && c != targetFile) {
                specificFile = c;
            } else if (c >= '1' && c <= '8' && Character.getNumericValue(c) != targetRank) {
                specificRank = Character.getNumericValue(c);
            }
        }

        // Convert target coordinates
        int tRank = 8 - targetRank;
        int tFile = targetFile - 'a';

        // Search for matching piece
        for (int r = 0; r < BOARD_SIZE; r++) {
            for (int f = 0; f < BOARD_SIZE; f++) {
                if (isPieceMatch(r, f, piece) &&
                        (specificFile == '\0' || f == (specificFile - 'a')) &&
                        (specificRank == -1 || r == (8 - specificRank))) {
                    // Verify if move is legal
                    if (isLegalMove(r, f, tRank, tFile, piece)) {
                        return new int[]{r, f};
                    }
                }
            }
        }
        throw new IllegalArgumentException("Invalid move: " + algebraicMove);
    }

    private boolean isPieceMatch(int rank, int file, char piece) {
        char boardPiece = board[rank][file];
        if (piece == 'P') {
            return isWhiteTurn ? boardPiece == 'P' : boardPiece == 'p';
        }
        return isWhiteTurn ? boardPiece == piece : boardPiece == Character.toLowerCase(piece);
    }

    private boolean isLegalMove(int fromRank, int fromFile, int toRank, int toFile, char piece) {
        // Basic movement patterns check
        switch (Character.toUpperCase(piece)) {
            case 'P':
                return isPawnMove(fromRank, fromFile, toRank, toFile);
            case 'R':
                return isRookMove(fromRank, fromFile, toRank, toFile);
            case 'N':
                return isKnightMove(fromRank, fromFile, toRank, toFile);
            case 'B':
                return isBishopMove(fromRank, fromFile, toRank, toFile);
            case 'Q':
                return isQueenMove(fromRank, fromFile, toRank, toFile);
            case 'K':
                return isKingMove(fromRank, fromFile, toRank, toFile);
            default:
                return false;
        }
    }

    private boolean isPawnMove(int fromRank, int fromFile, int toRank, int toFile) {
        int direction = isWhiteTurn ? -1 : 1;
        int fileDiff = Math.abs(fromFile - toFile);

        // Regular move
        if (fileDiff == 0) {
            return (fromRank + direction == toRank) ||
                    (fromRank == (isWhiteTurn ? 6 : 1) && fromRank + 2 * direction == toRank);
        }

        // Capture
        return fileDiff == 1 && fromRank + direction == toRank;
    }

    private boolean isRookMove(int fromRank, int fromFile, int toRank, int toFile) {
        return fromRank == toRank || fromFile == toFile;
    }

    private boolean isKnightMove(int fromRank, int fromFile, int toRank, int toFile) {
        int rankDiff = Math.abs(fromRank - toRank);
        int fileDiff = Math.abs(fromFile - toFile);
        return (rankDiff == 2 && fileDiff == 1) || (rankDiff == 1 && fileDiff == 2);
    }

    private boolean isBishopMove(int fromRank, int fromFile, int toRank, int toFile) {
        return Math.abs(fromRank - toRank) == Math.abs(fromFile - toFile);
    }

    private boolean isQueenMove(int fromRank, int fromFile, int toRank, int toFile) {
        return isRookMove(fromRank, fromFile, toRank, toFile) ||
                isBishopMove(fromRank, fromFile, toRank, toFile);
    }

    private boolean isKingMove(int fromRank, int fromFile, int toRank, int toFile) {
        return Math.abs(fromRank - toRank) <= 1 && Math.abs(fromFile - toFile) <= 1;
    }

    private void updateBoard(int fromRank, int fromFile, int toRank, int toFile) {
        board[toRank][toFile] = board[fromRank][fromFile];
        board[fromRank][fromFile] = '\0';
    }

    public List<String> getUciMoves() {
        return new ArrayList<>(uciMoves);
    }
}
