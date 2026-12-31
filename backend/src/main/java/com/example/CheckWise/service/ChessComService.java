package com.example.CheckWise.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class ChessComService {

    private final RestTemplate restTemplate;

    public ChessComService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String getUserProfile(String username) {
        String url = "https://api.chess.com/pub/player/" + username;
        return restTemplate.getForObject(url, String.class);
    }

    public String getUserStats(String username) {
        String url = "https://api.chess.com/pub/player/" + username + "/stats";
        return restTemplate.getForObject(url, String.class);
    }

    public String getUserGamesFromArchives(String username) {
        String url = "https://api.chess.com/pub/player/" + username + "/games/archives";
        return restTemplate.getForObject(url, String.class);
    }

    public String getUserGamesFromMonth(String username, String yearMonth) {
        String url = "https://api.chess.com/pub/player/" + username + "/games/" + yearMonth;
        return restTemplate.getForObject(url, String.class);
    }

    public String getUserDailyGames(String username) {
        String url = "https://api.chess.com/pub/player/" + username + "/games";
        return restTemplate.getForObject(url, String.class);
    }

    public String getClubProfile(String clubName) {
        String url = "https://api.chess.com/pub/club/" + clubName;
        return restTemplate.getForObject(url, String.class);
    }

    public String getClubMembers(String clubName) {
        String url = "https://api.chess.com/pub/club/" + clubName + "/members";
        return restTemplate.getForObject(url, String.class);
    }

    public String getTournamentResults(String tournamentId) {
        String url = "https://api.chess.com/pub/tournament/" + tournamentId;
        return restTemplate.getForObject(url, String.class);
    }

    public String getLeaderboards() {
        String url = "https://api.chess.com/pub/leaderboards";
        return restTemplate.getForObject(url, String.class);
    }

    public String getDailyPuzzle() {
        String url = "https://api.chess.com/pub/puzzle";
        return restTemplate.getForObject(url, String.class);
    }

    public String getStreamers() {
        String url = "https://api.chess.com/pub/streamers";
        return restTemplate.getForObject(url, String.class);
    }

    public String getMatchDetails(String matchId) {
        String url = "https://api.chess.com/pub/match/" + matchId;
        return restTemplate.getForObject(url, String.class);
    }
}

