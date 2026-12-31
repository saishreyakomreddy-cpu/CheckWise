package com.example.CheckWise.Stockfish;

import com.example.CheckWise.entity.Analysis;
import com.example.CheckWise.entity.MoveEvaluation;
import com.example.CheckWise.utils.PGNParserV2;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.*;
import java.util.*;

public class Stockfish {

    private final String stockfishPath;

    private Process engineProcess;
    private BufferedReader inputReader;
    private BufferedWriter outputWriter;

    public Stockfish(String stockfishPath) {
        this.stockfishPath = stockfishPath;
    }
    public boolean startEngine() {
        try {
            ProcessBuilder processBuilder = new ProcessBuilder(stockfishPath);
            processBuilder.redirectErrorStream(true);  // Merge stderr into stdout

            engineProcess = processBuilder.start();
            inputReader = new BufferedReader(new InputStreamReader(engineProcess.getInputStream()));
            outputWriter = new BufferedWriter(new OutputStreamWriter(engineProcess.getOutputStream()));

            sendCommand("uci");
            waitForReady();
            return true;
        } catch (IOException e) {
            e.printStackTrace();
            return false;
        }
    }

    private void waitForReady() {
        try {
            String line;
            while ((line = inputReader.readLine()) != null) {
                if (line.equals("uciok")) break;
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public void sendCommand(String command) {
        try {
            outputWriter.write(command + "\n");
            outputWriter.flush();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public void setOption(String name, String value) {
        sendCommand("setoption name " + name + " value " + value);
    }

    public void configureEngine() {
        setOption("Threads", "4");
        setOption("Hash", "256");
        setOption("MultiPV", "5");
        sendCommand("isready");
        try {
            String line;
            while ((line = inputReader.readLine()) != null) {
                if (line.equals("readyok")) break;
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public String getResponse(String command, int timeoutMs) {
        try {
            sendCommand(command);
            StringBuilder response = new StringBuilder();
            long startTime = System.currentTimeMillis();

            while (System.currentTimeMillis() - startTime < timeoutMs) {
                if (inputReader.ready()) {
                    String line = inputReader.readLine();
                    response.append(line).append("\n");
                    if (line.startsWith("bestmove")) {
                        break;
                    }
                }
            }
            return response.toString();
        } catch (IOException e) {
            e.printStackTrace();
            return "Error communicating with Stockfish.";
        }
    }

    public List<Analysis> analyzeGame(List<String> uciMoves, int depth) {
        List<Analysis> analyses = new ArrayList<>();

        // Analyze starting position
        sendCommand("position startpos");
        sendCommand("isready");
        String analysis = getResponse("go depth " + depth, 30000);
        analyses.add(new Analysis("startpos", null, parseMultiPV(analysis, true), parseEvaluation(analysis, true), true));

        // Analyze each position after each move
        boolean isWhiteToMove = false;
        String nextMove = null;

        for (int i = 0; i < uciMoves.size(); i++) {
            String currentMove = uciMoves.get(i);

            // Create full position string for Stockfish
            String fullPosition = String.join(" ", uciMoves.subList(0, i + 1));
            sendCommand("position startpos moves " + fullPosition);
            sendCommand("isready");
            analysis = getResponse("go depth " + depth, 30000);

            // After white's move, it's black to move, and vice versa
            isWhiteToMove = !isWhiteToMove;

            // Get next move's evaluation if it exists
            if (i + 1 < uciMoves.size()) {
                nextMove = uciMoves.get(i + 1);
            } else {
                nextMove = null;
            }

            List<MoveEvaluation> topMoves = parseMultiPV(analysis, isWhiteToMove);
            double evaluation = findMoveEvaluation(topMoves, nextMove);
            if (evaluation == Double.MIN_VALUE) {
                // If the played move wasn't in top moves, get its specific evaluation
                evaluation = parseEvaluation(analysis, isWhiteToMove);
            }

            analyses.add(new Analysis(
                    currentMove,  // Store just the current move in the Analysis object
                    currentMove,
                    topMoves,
                    evaluation,
                    isWhiteToMove
            ));
        }

        return analyses;
    }

    private double findMoveEvaluation(List<MoveEvaluation> topMoves, String actualMove) {
        if (actualMove == null) {
            return topMoves.isEmpty() ? 0.0 : topMoves.get(0).getScore();
        }

        // Normalize the evaluation based on who's to move
        for (MoveEvaluation move : topMoves) {
            if (move.getMove().equals(actualMove)) {
                return move.getScore();
            }
        }
        return Double.MIN_VALUE;
    }

    private List<MoveEvaluation> parseMultiPV(String output, boolean isWhiteToMove) {
        String[] lines = output.split("\n");
        Map<Integer, MoveEvaluation> latestMoves = new TreeMap<>();

        for (String line : lines) {
            if (line.startsWith("info") && line.contains("multipv") && line.contains("pv")) {
                try {
                    int pvNumber = Integer.parseInt(line.split("multipv ")[1].split(" ")[0]);
                    String[] parts = line.split(" pv ")[1].split(" ");
                    String move = parts[0];

                    double score = 0;
                    if (line.contains("score cp")) {
                        score = Integer.parseInt(line.split("score cp ")[1].split(" ")[0]) / 100.0;
                    } else if (line.contains("score mate")) {
                        int mateIn = Integer.parseInt(line.split("score mate ")[1].split(" ")[0]);
                        score = mateIn > 0 ? 1000.0 : -1000.0;
                    }

                    // Adjust score based on whose turn it is
                    if (!isWhiteToMove) {
                        score = -score;
                    }

                    latestMoves.put(pvNumber, new MoveEvaluation(move, score));
                } catch (Exception ignored) {
                }
            }
        }

        List<MoveEvaluation> moves = new ArrayList<>(latestMoves.values());
        return moves;
    }

    private double parseEvaluation(String output, boolean isWhiteToMove) {
        String[] lines = output.split("\n");
        for (String line : lines) {
            if (line.startsWith("info") && line.contains("multipv 1") && line.contains("score")) {
                try {
                    double score;
                    if (line.contains("score cp")) {
                        score = Integer.parseInt(line.split("score cp ")[1].split(" ")[0]) / 100.0;
                    } else if (line.contains("score mate")) {
                        int mateIn = Integer.parseInt(line.split("score mate ")[1].split(" ")[0]);
                        score = mateIn > 0 ? 1000.0 : -1000.0;
                    } else {
                        continue;
                    }
                    // Adjust score based on whose turn it is
                    return isWhiteToMove ? score : -score;
                } catch (Exception ignored) {
                }
            }
        }
        return 0.0;
    }

    public List<Analysis> analyzeFromPGN(String pgn, int depth) {
        PGNParserV2 pgnParser = new PGNParserV2();
        List<String> uciMoves;
        try {
            uciMoves = pgnParser.parsePGNToUCI(pgn);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
       // List<String> uciMoves = simulator.parsePGN(pgn);

        if (!startEngine()) {
            throw new RuntimeException("Failed to start Stockfish engine.");
        }

        configureEngine();
        List<Analysis> analyses = analyzeGame(uciMoves, depth);
        stopEngine();

        return analyses;
    }


    public void stopEngine() {
        try {
            sendCommand("quit");
            engineProcess.destroy();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}