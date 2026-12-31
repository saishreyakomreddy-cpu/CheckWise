package com.example.CheckWise.utils;

import com.github.bhlangonijr.chesslib.game.Game;
import com.github.bhlangonijr.chesslib.move.Move;
import com.github.bhlangonijr.chesslib.pgn.PgnHolder;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class PGNParserV2 {

    /**
     * Parses a PGN string and returns a list of moves in UCI format
     * @param pgnString The PGN formatted chess game
     * @return List of moves in UCI format (e.g., "e2e4", "e7e5", etc.)
     * @throws Exception if parsing fails
     */
    public List<String> parsePGNToUCI(String pgnString) throws Exception {
        // Create a temporary file to store the PGN
        Path tempFile = Files.createTempFile("temp_pgn_", ".pgn");
        Files.writeString(tempFile, pgnString);

        try {
            // Initialize PGN holder with the temporary file
            PgnHolder pgnHolder = new PgnHolder(tempFile.toString());
            pgnHolder.loadPgn();

            // Get the first game (assuming single game PGN)
            if (pgnHolder.getGames().isEmpty()) {
                throw new Exception("No games found in PGN");
            }

            Game game = pgnHolder.getGames().get(0);
            game.loadMoveText();

            // Convert moves to UCI format
            return game.getHalfMoves().stream()
                    .map(Move::toString)
                    .collect(Collectors.toList());

        } finally {
            // Clean up temporary file
            java.nio.file.Files.deleteIfExists(tempFile);
        }
    }

    /**
     * Parses multiple games from a PGN file and returns a list of move lists in UCI format
     * @param pgnFilePath Path to the PGN file containing multiple games
     * @return List of move lists, where each inner list represents one game's moves in UCI format
     * @throws Exception if parsing fails
     */
    public List<List<String>> parseMultipleGames(String pgnFilePath) throws Exception {
        PgnHolder pgnHolder = new PgnHolder(pgnFilePath);
        pgnHolder.loadPgn();

        List<List<String>> allGames = new ArrayList<>();

        for (Game game : pgnHolder.getGames()) {
            game.loadMoveText();
            List<String> moves = game.getHalfMoves().stream()
                    .map(Move::toString)
                    .collect(Collectors.toList());
            allGames.add(moves);
        }

        return allGames;
    }

    /**
     * Gets metadata for a specific game from a PGN file
     * @param pgnString The PGN formatted chess game
     * @return Map containing game metadata (Event, Site, Date, Round, White, Black, Result)
     * @throws Exception if parsing fails
     */
    public Map<String, String> getGameMetadata(String pgnString) throws Exception {
        Path tempFile = Files.createTempFile("temp_pgn_", ".pgn");
        Files.writeString(tempFile, pgnString);

        try {
            PgnHolder pgnHolder = new PgnHolder(tempFile.toString());
            pgnHolder.loadPgn();

            if (pgnHolder.getGames().isEmpty()) {
                throw new Exception("No games found in PGN");
            }

            Game game = pgnHolder.getGames().get(0);

            return Map.of(
                    "Event", game.getRound().getEvent().getName(),
                    "Site", game.getRound().getEvent().getSite(),
                    "Date", game.getDate(),
                    "Round", String.valueOf(game.getRound().getNumber()), // Convert Integer to String
                    "White", game.getWhitePlayer().getName(),
                    "Black", game.getBlackPlayer().getName(),
                    "Result", game.getResult().toString()
            );
        } finally {
           Files.deleteIfExists(tempFile);
        }
    }
}