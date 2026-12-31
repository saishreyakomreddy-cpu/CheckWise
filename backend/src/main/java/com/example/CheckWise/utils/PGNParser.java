package com.example.CheckWise.utils;


import com.example.CheckWise.entity.PGNGame;
import java.util.*;
import java.util.regex.*;

public class PGNParser {
    private static final Pattern TAG_PATTERN = Pattern.compile("\\[(\\w+)\\s+\"(.+?)\"\\]");
    private static final Pattern MOVE_PATTERN = Pattern.compile("\\d+\\.\\s+([\\w\\-+#=]+)(?:\\s+([\\w\\-+#=]+))?");

    public PGNGame parsePGN(String pgn) {
        PGNGame game = new PGNGame();
        String[] sections = pgn.split("\n\n");

        // Parse tags
        String[] tagLines = sections[0].split("\n");
        for (String line : tagLines) {
            Matcher matcher = TAG_PATTERN.matcher(line.trim());
            if (matcher.matches()) {
                game.setTag(matcher.group(1), matcher.group(2));
            }
        }

        // Parse moves
        if (sections.length > 1) {
            String moveText = sections[1].replaceAll("\n", " ").trim();
            Matcher moveMatcher = MOVE_PATTERN.matcher(moveText);

            ArrayList<String> whiteMoves = new ArrayList<>();
            ArrayList<String> blackMoves = new ArrayList<>();

            while (moveMatcher.find()) {
                String whiteMove = moveMatcher.group(1);
                whiteMoves.add(convertSingleMove(whiteMove));

                if (moveMatcher.group(2) != null) {
                    String blackMove = moveMatcher.group(2);
                    if (!blackMove.matches("1-0|0-1|1/2-1/2|\\*")) {
                        blackMoves.add(convertSingleMove(blackMove));
                    }
                }
            }

            game.setWhiteMoves(whiteMoves);
            game.setBlackMoves(blackMoves);

            // Extract result
            String result = moveText.substring(moveText.lastIndexOf(' ') + 1);
            if (result.matches("1-0|0-1|1/2-1/2|\\*")) {
                game.setResult(result);
            }
        }

        return game;
    }

    public String convertSingleMove(String move) {
        // Direct UCI moves (already in correct format)
        if (move.matches("[a-h][1-8][a-h][1-8]")) {
            return move;
        }

        // Handle special moves
        switch (move) {
            case "O-O": return "e1g1";
            case "O-O-O": return "e1c1";
        }

        // Handle captures
        if (move.contains("x")) {
            String destination = move.substring(move.indexOf('x') + 1);
            if (Character.isUpperCase(move.charAt(0))) {
                return move; // Piece capture, needs position tracking
            } else {
                char sourceFile = move.charAt(0);
                return sourceFile + "2" + destination; // Simplified pawn capture
            }
        }

        // Handle check and checkmate
        move = move.replace("+", "").replace("#", "");

        // Handle piece moves
        if (Character.isUpperCase(move.charAt(0))) {
            return move; // Needs position tracking
        }

        // Handle pawn moves
        if (move.length() == 2) {
            char file = move.charAt(0);
            char rank = move.charAt(1);
            char sourceRank = rank > '4' ? '7' : '2';
            return file + String.valueOf(sourceRank) + move;
        }

        return move;
    }

    public List<String> convertMovesToUCI(List<String> moves) {
        List<String> uciMoves = new ArrayList<>();
        for (String move : moves) {
            if (move.equals("1-0") || move.equals("0-1") || move.equals("1/2-1/2") || move.equals("*")) {
                continue;
            }
            if (move.matches("[a-h][1-8][a-h][1-8]")) {
                uciMoves.add(move);
            } else {
                uciMoves.add(convertSingleMove(move));
            }
        }
        return uciMoves;
    }

    public List<String> getCombinedMoves(PGNGame game) {
        List<String> combined = new ArrayList<>();
        List<String> whiteMoves = game.getWhiteMoves();
        List<String> blackMoves = game.getBlackMoves();

        for (int i = 0; i < Math.max(whiteMoves.size(), blackMoves.size()); i++) {
            if (i < whiteMoves.size()) {
                combined.add(whiteMoves.get(i));
            }
            if (i < blackMoves.size()) {
                combined.add(blackMoves.get(i));
            }
        }
        return combined;
    }
}