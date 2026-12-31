package com.example.CheckWise.service;

import com.example.CheckWise.Stockfish.Stockfish;
import com.example.CheckWise.Stockfish.StockfishPool;
import com.example.CheckWise.dto.PGNGameDTO;
import com.example.CheckWise.entity.Analysis;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GameAnalyserService {
    private final StockfishPool stockfishPool;

    @Autowired
    public GameAnalyserService(StockfishPool stockfishPool) {
        this.stockfishPool = stockfishPool;
    }

    public List<Analysis> analyseGame(PGNGameDTO pgn) {
        Stockfish stockfish = null;
        try {
            stockfish = stockfishPool.acquire();
            return stockfish.analyzeFromPGN(pgn.getPgn(), pgn.getDepth());
        } catch (InterruptedException e) {
            throw new RuntimeException("Failed to acquire Stockfish engine", e);
        } finally {
            if (stockfish != null) {
                stockfishPool.release(stockfish);
            }
        }
    }
}