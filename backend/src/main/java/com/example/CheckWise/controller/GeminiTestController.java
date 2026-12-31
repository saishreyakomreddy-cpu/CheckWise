package com.example.CheckWise.controller;


import com.example.CheckWise.Gemini.GeminiAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GeminiTestController {

    private final GeminiAIService geminiAIService;

    @Autowired
    public GeminiTestController(GeminiAIService geminiAIService) {
        this.geminiAIService = geminiAIService;
    }

}

