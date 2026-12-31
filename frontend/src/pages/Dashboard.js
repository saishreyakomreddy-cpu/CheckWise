import React, { useState, useEffect } from 'react';
import {
  BarChart2, Clock, Trophy, Brain, 
  Activity, ArrowUp, ArrowDown, Zap, 
  Target, Puzzle, User, Users,
  Award, Timer, Crosshair
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import ApiEndpoints from '../constants/ApiEndpoints';
import httpService from '../services/HttpService';
import { getUserDataByUID } from '../services/CRUDService';
import ChessAnalytics from '../utils/StatisticsCalculator';

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>{children}</div>
);

const CardHeader = ({ children }) => (
  <div className="p-4 border-b border-gray-200">{children}</div>
);

const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900">{children}</h3>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch the current user's data
        const userDoc = await getUserDataByUID();

        if (!userDoc) {
          console.error('No user found.');
          setLoading(false);
          return;
        }

        const currentUser = userDoc.chessUsername; // Use the ID or email from the user document

        // Fetch user stats and details using the current user's ID
        const [detailsResponse, statsResponse] = await Promise.all([
          httpService.get(ApiEndpoints.USERS.GET_DETAILS(currentUser)),
          httpService.get(ApiEndpoints.USERS.GET_STATS(currentUser)),
        ]);

        setUserDetails(detailsResponse.data);
        setStats(statsResponse.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  const calculateTotalGames = () => {
    const modes = ['chess_blitz', 'chess_rapid', 'chess_bullet'];
    let total = 0;
    
    modes.forEach(mode => {
      if (stats?.[mode]?.record) {
        const record = stats[mode].record;
        total += (record.win || 0) + (record.loss || 0) + (record.draw || 0);
      }
    });
    return total;
  };

  const calculateOverallWinRate = () => {
    const modes = ['chess_blitz', 'chess_rapid', 'chess_bullet'];
    let totalWins = 0;
    let totalGames = 0;
    
    modes.forEach(mode => {
      if (stats?.[mode]?.record) {
        const record = stats[mode].record;
        totalWins += record.win || 0;
        totalGames += (record.win || 0) + (record.loss || 0) + (record.draw || 0);
      }
    });
    
    return totalGames > 0 ? ((totalWins / totalGames) * 100).toFixed(1) : '0.0';
  };

  const getBestTimeControl = () => {
    const modes = [
      { key: 'chess_blitz', name: 'Blitz' },
      { key: 'chess_rapid', name: 'Rapid' },
      { key: 'chess_bullet', name: 'Bullet' }
    ];
    
    let highest = { rating: 0, name: 'None' };
    
    modes.forEach(mode => {
      const rating = stats?.[mode.key]?.last?.rating;
      if (rating && rating > highest.rating) {
        highest = { rating, name: mode.name };
      }
    });
    
    return highest;
  };

  const performanceData = [
    { date: 'Start', rating: stats?.tactics?.lowest?.rating || 0 },
    { date: 'Current', rating: stats?.tactics?.highest?.rating || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Games Played</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {calculateTotalGames()}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Across All Formats</p>
              </div>
              <Activity className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Overall Win Rate</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {calculateOverallWinRate()}%
                </h3>
                <p className="text-sm text-gray-500 mt-1">All Time Controls</p>
              </div>
              <Trophy className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Best Time Control</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {getBestTimeControl().name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Rating: {getBestTimeControl().rating}
                </p>
              </div>
              <Award className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Tactics Rating</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {stats?.tactics?.highest?.rating || 'N/A'}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Highest Achieved</p>
              </div>
              <Brain className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Time Controls Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {['chess_rapid', 'chess_blitz', 'chess_bullet'].map((timeControl, index) => {
          const data = stats?.[timeControl];
          const icon = index === 0 ? Clock : index === 1 ? Zap : Target;
          const name = timeControl.split('_')[1].charAt(0).toUpperCase() + timeControl.split('_')[1].slice(1);
          
          if (!data) return null;

          const currentRating = data?.last?.rating;
          const highestRating = data?.best?.rating;
          const ratingDiff = currentRating && highestRating ? highestRating - currentRating : null;
          const record = data?.record || { win: 0, loss: 0, draw: 0 };
          const totalGames = record.win + record.loss + record.draw;
          const winRate = totalGames > 0 ? ((record.win / totalGames) * 100).toFixed(1) : '0.0';

          return (
            <Card key={timeControl}>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  {React.createElement(icon, { className: "w-5 h-5 text-purple-600" })}
                  <CardTitle>{name} Statistics</CardTitle>
                </div>
              </CardHeader>
              <div className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Current Rating</span>
                  <span className="font-semibold">{currentRating || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Highest Rating</span>
                  <span className="font-semibold">{highestRating || 'N/A'}</span>
                </div>
                {ratingDiff !== null && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">From Peak</span>
                    <span className={`font-semibold flex items-center ${ratingDiff <= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {ratingDiff <= 0 ? <ArrowUp className="w-4 h-4 mr-1" /> : <ArrowDown className="w-4 h-4 mr-1" />}
                      {Math.abs(ratingDiff)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Games Played</span>
                  <span className="font-semibold">{totalGames}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Win Rate</span>
                  <span className="font-semibold">{winRate}%</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="text-center p-2 bg-green-100 rounded">
                    <div className="text-sm text-gray-600">Wins</div>
                    <div className="font-bold text-green-600">{record.win}</div>
                  </div>
                  <div className="text-center p-2 bg-red-100 rounded">
                    <div className="text-sm text-gray-600">Losses</div>
                    <div className="font-bold text-red-600">{record.loss}</div>
                  </div>
                  <div className="text-center p-2 bg-gray-100 rounded">
                    <div className="text-sm text-gray-600">Draws</div>
                    <div className="font-bold text-gray-600">{record.draw}</div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Rating Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Tactics Rating Progress</CardTitle>
        </CardHeader>
        <div className="p-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 2000]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#9333ea"
                  strokeWidth={2}
                  dot={{ fill: '#9333ea' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <div className="p-4">
          <div className="space-y-4">
            {[
              {
                name: 'Puzzle Rush Score',
                value: stats?.puzzle_rush?.best?.score || 'N/A',
                icon: <Puzzle className="w-4 h-4 text-purple-600" />,
              },
              {
                name: 'League',
                value: userDetails?.league || 'N/A',
                icon: <Trophy className="w-4 h-4 text-yellow-500" />,
              },
              {
                name: 'Followers',
                value: userDetails?.followers || 'N/A',
                icon: <Users className="w-4 h-4 text-blue-500" />,
              },
            ].map((achievement, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  {achievement.icon}
                  <span className="font-medium">{achievement.name}</span>
                </div>
                <span className="text-gray-900 font-semibold">
                  {achievement.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;