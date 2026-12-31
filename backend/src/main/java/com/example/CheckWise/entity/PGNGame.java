package com.example.CheckWise.entity;

import java.util.*;

public class PGNGame {
    private Map<String, String> tags = new HashMap<>();
    private ArrayList<String> whiteMoves = new ArrayList<>();
    private ArrayList<String> blackMoves = new ArrayList<>();
    private String result;

    public void setTag(String key, String value) {
        tags.put(key, value);
    }

    public String getTag(String key) {
        return tags.get(key);
    }

    public void addWhiteMove(String move) {
        whiteMoves.add(move);
    }

    public void addBlackMove(String move) {
        blackMoves.add(move);
    }

    public ArrayList<String> getWhiteMoves() {
        return whiteMoves;
    }

    public ArrayList<String> getBlackMoves() {
        return blackMoves;
    }

    public void setResult(String result) {
        this.result = result;
    }

    public String getResult() {
        return result;
    }

    // Convenience methods for common tags
    public String getEvent() { return getTag("Event"); }
    public String getSite() { return getTag("Site"); }
    public String getDate() { return getTag("Date"); }
    public String getWhitePlayer() { return getTag("White"); }
    public String getBlackPlayer() { return getTag("Black"); }
    public String getWhiteElo() { return getTag("WhiteElo"); }
    public String getBlackElo() { return getTag("BlackElo"); }

    public void setWhiteMoves(ArrayList<String> whiteMoves) {
        this.whiteMoves =whiteMoves;
    }

    public void setBlackMoves(ArrayList<String> blackMoves) {
        this.blackMoves = blackMoves;
    }
}