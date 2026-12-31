import React, { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Clock, TrendingUp, Grid3X3, Timer } from 'lucide-react';

const ChessAnalytics = ({ games, username }) => {
  const stats = useMemo(() => {
    const analysis = {
      totalGames: games.length,
      wins: 0,
      losses: 0,
      avgGameLength: 0,
      avgRating: 0,
      whiteGames: 0,
      blackGames: 0,
      avgTimeControl: 0,
      openings: {},
      mostPlayedOpening: { name: '', count: 0 },
      avgOpponentRating: 0,
      totalMoves: 0,
      timeClassDistribution: {},
      resultsByColor: {
        white: { wins: 0, losses: 0 },
        black: { wins: 0, losses: 0 }
      },
      // New statistics
      ratingProgression: [],
      openingWinRates: {},
      moveTimingStats: {
        earlyGame: { moves: 0, time: 0 },
        midGame: { moves: 0, time: 0 },
        endGame: { moves: 0, time: 0 }
      },
      averageGamePhases: {
        opening: 0,    // moves 1-10
        middlegame: 0, // moves 11-30
        endgame: 0     // moves 31+
      },
      timeManagement: {
        averageTimePerMove: 0,
        timeUsagePattern: {
          opening: 0,
          middlegame: 0,
          endgame: 0
        }
      },
      performanceByTimeOfDay: {},
      winStreaks: {
        current: 0,
        longest: 0
      },
      openingMoves: {
        asWhite: {},
        asBlack: {}
      },
      materialBalance: {
        averageAdvantage: 0,
        gamesWithMaterialAdvantage: 0
      }
    };

    let currentStreak = 0;
    let previousRating = null;

    games.forEach((game, index) => {
      // Existing basic statistics
      const moves = game.pgn.split('\n').pop().split(' ').length / 3;
      analysis.totalMoves += moves;
      
      const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
      const playerRating = isWhite ? game.white.rating : game.black.rating;
      const opponentRating = isWhite ? game.black.rating : game.white.rating;
      
      // Rating progression
      analysis.ratingProgression.push({
        gameNumber: index + 1,
        rating: playerRating,
        opponentRating: opponentRating
      });

      // Win streaks
      const isWin = (isWhite && game.white.result === 'win') || (!isWhite && game.black.result === 'win');
      if (isWin) {
        currentStreak++;
        analysis.winStreaks.longest = Math.max(analysis.winStreaks.longest, currentStreak);
      } else {
        currentStreak = 0;
      }

      // Opening analysis
      const openingMoves = game.pgn
        .split('\n')
        .pop()
        .split(' ')
        .slice(0, 20); // First 10 moves

      const openingString = openingMoves.join(' ');
      const openingCollection = isWhite ? analysis.openingMoves.asWhite : analysis.openingMoves.asBlack;
      openingCollection[openingString] = (openingCollection[openingString] || 0) + 1;

      // Time management analysis
      const timeControl = parseInt(game.time_control);
      const timePerPhase = timeControl / 3; // Roughly divide game into three phases

      analysis.timeManagement.timeUsagePattern.opening += timePerPhase;
      analysis.timeManagement.timeUsagePattern.middlegame += timePerPhase;
      analysis.timeManagement.timeUsagePattern.endgame += timePerPhase;

      // Game phase length analysis
      analysis.averageGamePhases.opening += Math.min(10, moves);
      analysis.averageGamePhases.middlegame += Math.max(0, Math.min(20, moves - 10));
      analysis.averageGamePhases.endgame += Math.max(0, moves - 30);

      // Time of day performance
      const gameTime = new Date(game.end_time * 1000).getHours();
      const timeBlock = Math.floor(gameTime / 4); // 4-hour blocks
      if (!analysis.performanceByTimeOfDay[timeBlock]) {
        analysis.performanceByTimeOfDay[timeBlock] = { games: 0, wins: 0 };
      }
      analysis.performanceByTimeOfDay[timeBlock].games++;
      if (isWin) analysis.performanceByTimeOfDay[timeBlock].wins++;

      // Update color stats
      if (isWhite) {
        analysis.whiteGames++;
        if (isWin) {
          analysis.wins++;
          analysis.resultsByColor.white.wins++;
        } else {
          analysis.losses++;
          analysis.resultsByColor.white.losses++;
        }
      } else {
        analysis.blackGames++;
        if (isWin) {
          analysis.wins++;
          analysis.resultsByColor.black.wins++;
        } else {
          analysis.losses++;
          analysis.resultsByColor.black.losses++;
        }
      }

      // Rating tracking
      analysis.avgRating += playerRating;
      analysis.avgOpponentRating += opponentRating;
      
      if (previousRating !== null) {
        const ratingChange = playerRating - previousRating;
        // Track significant rating changes
        if (Math.abs(ratingChange) > 20) {
          analysis.significantRatingChanges++;
        }
      }
      previousRating = playerRating;
    });

    // Calculate averages and finalize statistics
    if (analysis.totalGames > 0) {
      analysis.avgGameLength = analysis.totalMoves / analysis.totalGames;
      analysis.avgRating = Math.round(analysis.avgRating / analysis.totalGames);
      analysis.avgOpponentRating = Math.round(analysis.avgOpponentRating / analysis.totalGames);
      
      // Average game phases
      analysis.averageGamePhases.opening /= analysis.totalGames;
      analysis.averageGamePhases.middlegame /= analysis.totalGames;
      analysis.averageGamePhases.endgame /= analysis.totalGames;

      // Time management averages
      Object.keys(analysis.timeManagement.timeUsagePattern).forEach(phase => {
        analysis.timeManagement.timeUsagePattern[phase] = 
          Math.round(analysis.timeManagement.timeUsagePattern[phase] / analysis.totalGames);
      });
    }

    return analysis;
  }, [games]);

  const timeOfDayData = Object.entries(stats.performanceByTimeOfDay).map(([hour, data]) => ({
    timeBlock: `${hour * 4}-${hour * 4 + 4}`,
    winRate: (data.wins / data.games) * 100
  }));

  const ratingProgressionData = stats.ratingProgression.map((game, index) => ({
    game: index + 1,
    rating: game.rating,
    opponent: game.opponentRating
  }));

  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Progression Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <TrendingUp className="mr-2" /> Rating Progression
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ratingProgressionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="game" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="rating" stroke="#8884d8" name="Player Rating" />
                <Line type="monotone" dataKey="opponent" stroke="#82ca9d" name="Opponent Rating" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Time of Day Performance */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <Clock className="mr-2" /> Performance by Time of Day
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeOfDayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timeBlock" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="winRate" fill="#8884d8" name="Win Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Statistics Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6 lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="font-bold text-lg text-gray-800">Performance Metrics</h3>
              <p className="text-gray-600">Win Rate: <span className="font-semibold">{((stats.wins / stats.totalGames) * 100).toFixed(1)}%</span></p>
              <p className="text-gray-600">Longest Win Streak: <span className="font-semibold">{stats.winStreaks.longest}</span></p>
              <p className="text-gray-600">Average Rating Gain: <span className="font-semibold">
                {stats.ratingProgression.length > 1 ? 
                  (stats.ratingProgression[stats.ratingProgression.length - 1].rating - 
                   stats.ratingProgression[0].rating) / stats.ratingProgression.length : 0}
              </span></p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-lg text-gray-800">Game Phase Analysis</h3>
              <p className="text-gray-600">Average Opening Length: <span className="font-semibold">{stats.averageGamePhases.opening.toFixed(1)} moves</span></p>
              <p className="text-gray-600">Average Middlegame Length: <span className="font-semibold">{stats.averageGamePhases.middlegame.toFixed(1)} moves</span></p>
              <p className="text-gray-600">Average Endgame Length: <span className="font-semibold">{stats.averageGamePhases.endgame.toFixed(1)} moves</span></p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-lg text-gray-800">Time Management</h3>
              <p className="text-gray-600">Opening Time Usage: <span className="font-semibold">{stats.timeManagement.timeUsagePattern.opening}s</span></p>
              <p className="text-gray-600">Middlegame Time Usage: <span className="font-semibold">{stats.timeManagement.timeUsagePattern.middlegame}s</span></p>
              <p className="text-gray-600">Endgame Time Usage: <span className="font-semibold">{stats.timeManagement.timeUsagePattern.endgame}s</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChessAnalytics;

