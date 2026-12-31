package com.example.CheckWise.entity;

import java.util.List;

public class Analysis {
    private String position;
    private String lastMove;
    private List<MoveEvaluation> topMoves;
    private double evaluation;
    private boolean isWhiteToMove;

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    private String description;

    // Constructor
    public Analysis(String position, String lastMove, List<MoveEvaluation> topMoves, double evaluation, boolean isWhiteToMove) {
        this.position = position;
        this.lastMove = lastMove;
        this.topMoves = topMoves;
        this.evaluation = evaluation;
        this.isWhiteToMove = isWhiteToMove;
    }

    // Getter methods
    public String getPosition() {
        return position;
    }

    public String getLastMove() {
        return lastMove;
    }

    public List<MoveEvaluation> getTopMoves() {
        return topMoves;
    }

    public double getEvaluation() {
        return evaluation;
    }

    public boolean isWhiteToMove() {
        return isWhiteToMove;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append(String.format(
                "Last Move: %s, Eval: %.2f, White to Move: %b, Top Moves: ",
                lastMove == null ? "Start" : lastMove,
                evaluation,
                isWhiteToMove
        ));

        if (topMoves.isEmpty()) {
            sb.append("N/A");
        } else {
            for (int i = 0; i < topMoves.size(); i++) {
                sb.append(String.format("%d. %s", i + 1, topMoves.get(i).toString()));
                if (i < topMoves.size() - 1) {
                    sb.append(", ");
                }
            }
        }

        return sb.toString();
    }


}
