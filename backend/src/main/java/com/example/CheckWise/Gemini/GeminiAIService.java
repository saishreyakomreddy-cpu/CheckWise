package com.example.CheckWise.Gemini;

import com.example.CheckWise.entity.Analysis;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import java.util.List;
import java.util.Map;

@Service
public class GeminiAIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String GEMINI_API_URL;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiAIService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
    }

    private String generateContent(String query) {
        String url = GEMINI_API_URL + "?key=" + apiKey;

        try {
            ObjectNode requestBody = objectMapper.createObjectNode();
            ObjectNode content = objectMapper.createObjectNode();
            ObjectNode part = objectMapper.createObjectNode();

            part.put("text", query);
            content.putArray("parts").add(part);
            requestBody.putArray("contents").add(content);

            String jsonRequestBody = objectMapper.writeValueAsString(requestBody);

            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");

            HttpEntity<String> entity = new HttpEntity<>(jsonRequestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);
            return response.getBody();
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to create request body: " + e.getMessage());
        }
    }

    public List<Analysis> analyzeGameWithDescriptions(List<Analysis> analyses) {
        // First get the descriptions using the existing analysis logic
        List<String> descriptions = analyzeGame(analyses);

        // Update each Analysis object with its corresponding description
        for (int i = 1; i < analyses.size() && i < descriptions.size(); i++) {
            analyses.get(i).setDescription(descriptions.get(i));
        }

        return analyses;
    }

    private List<String> analyzeGame1(List<Analysis> analyses) {
        StringBuilder prompt = new StringBuilder(
                "You are a chess engine providing move-by-move analysis you absolutely have to give analysis for all the positions you cannot omit even a single one strictly:\n\n" +
                        "ANALYSIS REQUIREMENTS:\n" +
                        "1. Write one clear, informative sentence (10-15 words) focusing on:\n" +
                        "   - Key strategic ideas and plans\n" +
                        "   - Critical tactical opportunities\n" +
                        "   - Major positional transformations\n" +
                        "2. EVALUATION THRESHOLDS:\n" +
                        "   - For advantage > +1.5: Explain winning chances and best continuation\n" +
                        "   - For advantage > +3.0: Describe path to victory and key threats\n" +
                        "   - For equal positions (±0.5): Focus on strategic possibilities for both sides\n\n" +
                        "3. SPECIAL MENTIONS:\n" +
                        "   - Include specific moves ONLY for:\n" +
                        "     * Tactical blows\n" +
                        "     * Game-changing decisions\n" +
                        "     * Critical defensive resources\n" +
                        "   - Name the opening only when it becomes clearly defined\n" +
                        "   - Reference engine lines when they reveal surprising tactics\n\n" +
                        "4. RESPONSE FORMAT:\n" +
                        "   - Return analysis as a JSON array of strings\n" +
                        "   - There should be strictly exactly the same amount of items in array as the number of moves " +
                        "   - Each string should be a complete, self-contained analysis\n" +
                        "   - Focus on actionable insights over general observations\n\n" +
                        "5. KEY ELEMENTS TO HIGHLIGHT:\n" +
                        "   - Pawn structure changes\n" +
                        "   - Piece placement improvements\n" +
                        "   - Control of key squares\n" +
                        "   - King safety considerations\n" +
                        "   - Initiative shifts\n" +
                        "   - Concrete threats\n\n" +
                        "Now analyzing the following game positions:\n\n"
        );

        for (Analysis analysis : analyses) {
            if(analysis.getLastMove()==null){
                continue;
            }
            prompt.append(String.format(
                    "Move Played: %s, Is White's turn: %s, Evaluation: %.2f, Top Engine moves: %s\n",
                    analysis.getPosition(),
                    analysis.isWhiteToMove(),
                    analysis.getEvaluation(),
                    analysis.getTopMoves()
            ));
        }
        String response = generateContent(prompt.toString());

        try {
            JsonNode rootNode = objectMapper.readTree(response);
            String textContent = rootNode
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText();

            textContent = textContent.replace("```json", "").replace("```", "").trim();
            return objectMapper.readValue(textContent, new TypeReference<List<String>>() {});

        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to parse Gemini API response: " + e.getMessage());
        }
    }
    private List<String> analyzeGame(List<Analysis> analyses) {
        StringBuilder prompt = new StringBuilder(
                "You are a chess engine providing detailed, move-by-move analysis. Focus on key ideas and tactical shifts." +
                        " Don't mention them just give a 10-15 word summary of the situation but this is for my app so give the analysis " +
                        "for every move and do not skip any part you tend to skip the last 10-15 moves so keep that in mind" +
                        "And do not calculate checkmate so easily you are checkmating very early either the game has checkmate on the last move or does not have at all" +
                        " and do not go too emotional and keep the response format in a way so that my code can parse it." +
                        " It just needs an array of analysis strings and no more components\n" +
                        "For each move, highlight:\n" +
                        "1. Strategic plans\n" +
                        "2. Tactical opportunities\n" +
                        "3. Describe about the move played and top ideas\n" +
                        "4. White and black moves should be separate items in the array\n" +
                        "5. And It should have strictly " +(analyses.size() )+ " analysis in the array not less not more\n"+
                        "6. And the top moves are moves recommended by the engine and not the moves that are played so do not checkmate and do not think that top moves are played in the real game early as that is not possible.\n" +
                        "And even if the evaluation is 1000 that does not mean the player is checkmated checkmate can only be played on the last move or cannot be played.\n" +
                        "And do not give vague analysis like \"Black fails to find a way out of the attack\" or \"\"Black fails to find a way out of the attack\",\n" +
                        "Give analysis that has some meaning like \"Black's e5 weakens kingside, white has positional edge.\" or \"\tBlack's king is under attack, losing position rapidly\".\n " +

                        "Now analyzing the following game positions:\n\n"
        );

        for (Analysis analysis : analyses) {
            if (analysis.getLastMove() == null) {
                continue;
            }
            if(analysis.isWhiteToMove()){
                prompt.append("White plays ");
            }else {
                prompt.append("Black plays ");
            }
            prompt.append(String.format(
                    " %s, Evaluation: %.2f, Top Engine moves: %s ",
                    analysis.getPosition(),
                    analysis.getEvaluation(),
                    analysis.getTopMoves()
            ));

        }

        // Debugging prompt to check how it looks
        // System.out.println("Prompt: " + prompt);

        String response = generateContent(prompt.toString());

        try {
            JsonNode rootNode = objectMapper.readTree(response);
            String textContent = rootNode
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText();

            // Clean up the Markdown (if needed) and extract move-wise analysis
            textContent = textContent.replaceAll("```json|```", "").trim();  // Remove the JSON code block markers
            textContent = textContent.replaceAll("\"", "").trim();  // Remove double quotes from the string (since it is a JSON array)

            // Remove leading and trailing spaces and extra newlines
            textContent = textContent.replace("\n\n", "\n").trim();

            // Split the analysis into parts, one for each move
            String[] analysisParts = textContent.split("\\n");  // Split by newline characters (after removing excess)

            // Return the structured analysis as a list of strings
            return List.of(analysisParts);

        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to parse Gemini API response: " + e.getMessage());
        }
    }

}