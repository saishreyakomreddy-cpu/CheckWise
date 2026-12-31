package com.example.CheckWise.entity;

public class MoveEvaluation {
    private String move;
    private double score;

    // Constructor
    public MoveEvaluation(String move, double score) {
        this.move = move;
        this.score = score;
    }

    // Getter methods
    public String getMove() {
        return move;
    }

    public double getScore() {
        return score;
    }

    @Override
    public String toString() {
        return String.format("%s (%.2f)", move, score);
    }
}
