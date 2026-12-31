package com.example.CheckWise.controller;

import com.example.CheckWise.service.ChessComService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ChessComController {

    private final ChessComService chessComService;

    public ChessComController(ChessComService chessComService) {
        this.chessComService = chessComService;
    }

    @GetMapping("/api/user/{username}")
    public String getUserProfile(@PathVariable String username) {
        return chessComService.getUserProfile(username);
    }

    @GetMapping("/api/user/{username}/stats")
    public String getUserStats(@PathVariable String username) {
        return chessComService.getUserStats(username);
    }

    @GetMapping("/api/user/{username}/games/archives")
    public String getUserGamesFromArchives(@PathVariable String username) {
        return chessComService.getUserGamesFromArchives(username);
    }

    @GetMapping("/api/user/{username}/games/{year}/{month}")
    public String getUserGamesByMonth(@PathVariable String username, @PathVariable String year, @PathVariable String month) {

        return chessComService.getUserGamesFromMonth(username, year + "/" + month);
    }

    @GetMapping("/api/user/{username}/games/daily")
    public String getUserDailyGames(@PathVariable String username) {
        return chessComService.getUserDailyGames(username);
    }

    @GetMapping("/api/club/{clubName}")
    public String getClubProfile(@PathVariable String clubName) {
        return chessComService.getClubProfile(clubName);
    }

    @GetMapping("/api/club/{clubName}/members")
    public String getClubMembers(@PathVariable String clubName) {
        return chessComService.getClubMembers(clubName);
    }

    @GetMapping("/api/tournament/{tournamentId}")
    public String getTournamentResults(@PathVariable String tournamentId) {
        return chessComService.getTournamentResults(tournamentId);
    }

    @GetMapping("/api/leaderboards")
    public String getLeaderboards() {
        return chessComService.getLeaderboards();
    }

    @GetMapping("/api/puzzle/daily")
    public String getDailyPuzzle() {
        return chessComService.getDailyPuzzle();
    }

    @GetMapping("/api/streamers")
    public String getStreamers() {
        return chessComService.getStreamers();
    }

    @GetMapping("/api/match/{matchId}")
    public String getMatchDetails(@PathVariable String matchId) {
        return chessComService.getMatchDetails(matchId);
    }
}
