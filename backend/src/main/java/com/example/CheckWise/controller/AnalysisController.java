package com.example.CheckWise.controller;

import com.example.CheckWise.Gemini.GeminiAIService;
import com.example.CheckWise.dto.PGNGameDTO;
import com.example.CheckWise.entity.Analysis;
import com.example.CheckWise.service.GameAnalyserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/games/analysis")
public class AnalysisController {

    private final GeminiAIService geminiAIService;
    private final GameAnalyserService gameAnalyserService;

    @Autowired
    public AnalysisController(GeminiAIService geminiAIService,GameAnalyserService gameAnalyserService) {
        this.geminiAIService = geminiAIService;
        this.gameAnalyserService = gameAnalyserService;
    }

    @PostMapping("/analyseGame")
    public List<Analysis> getAnalysis(@RequestBody PGNGameDTO pgn){
        return  geminiAIService.analyzeGameWithDescriptions(gameAnalyserService.analyseGame(pgn));
    }
}
