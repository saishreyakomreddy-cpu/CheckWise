import React, { useState, useEffect } from 'react';
import { Clock, Zap, PlayCircle, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ApiEndpoints from '../constants/ApiEndpoints';
import httpService from '../services/HttpService';
import GameThumbnail from '../components/GameThumbnail';
import { getUserDataByUID } from '../services/CRUDService';

const currentUser = "User-Cracked";

// Card Components
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children }) => (
  <div className="p-4">
    {children}
  </div>
);

const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900">
    {children}
  </h3>
);

const MyGames = () => {
  const navigate = useNavigate();
  const [gamesData, setGamesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchCurrentUser = async () => {
    try {
      // Replace 'uid' with the actual method to get the authenticated user's UID
      
      const uid = localStorage.getItem('userId').trim(); // Example: Get UID from localStorage
      console.log("uid:", uid);
      if (!uid) throw new Error('User UID not found');

      const userData = await getUserDataByUID();
      console.log("userData in my games :", userData);

      if (!userData || !userData.chessUsername) throw new Error('Failed to fetch user data');
      
      setCurrentUser(userData.chessUsername);
    } catch (error) {
      console.error('Error fetching current user:', error);
      setLoading(false);
    }
  };

  const fetchGames = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const url = ApiEndpoints.GAME.GET_BY_MONTH(currentUser, year, month);

      const response = await httpService.get(url);
      if (!response) throw new Error('Failed to fetch games');
      const data = response.data.games.reverse();
      setGamesData(data || []);
    } catch (error) {
      console.error('Error fetching games:', error);
      setGamesData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchGames();
    }
  }, [currentUser]);

  const handleGameClick = (game) => {

    console.log(currentUser+"||"+game.white.username+"||"+game.black.username);

    
    const gameData = {
      pgn: game.pgn,
      initialPosition: game.initial_setup,
      white: game.white,
      black: game.black,
      timeControl: game.time_control,
      timeClass: game.time_class,
      shouldFlip: game.black.username === currentUser,
      uuid: game.uuid,
      endTime: game.end_time,
      fen: game.fen
    };

    localStorage.setItem('currentAnalysisGame', JSON.stringify(gameData));
    navigate(`/analysisBoard/${game.uuid}`);
  };

  const renderTimeControlIcon = (timeControl) => {
    switch (timeControl) {
      case 'rapid':
        return <Clock className="text-green-500" />;
      case 'blitz':
        return <Zap className="text-yellow-200 fill-current"  />;
      case 'bullet':
        return <PlayCircle className="text-red-500" />;
      case 'daily':
        return <Sun className="text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Games</CardTitle>
          </CardHeader>
          <div className="p-6">
            <div className="space-y-6">
              {loading ? (
                <div>Loading...</div>
              ) : (
                gamesData.map((game) => (
                  <div 
                    key={game.uuid} 
                    className="relative flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors duration-200"
                    onClick={() => handleGameClick(game)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-30 h-30 bg-gray-200 overflow-hidden">
                        <GameThumbnail fen={game.fen} />
                      </div>
                      <div>
                        <span className="font-medium text-xl">
                          {game.white.username === currentUser ? (
                            <>
                              {game.black.username} ({game.black.rating})
                              <span className="text-gray-500 text-sm"> Black </span>
                            </>
                          ) : (
                            <>
                              {game.white.username} ({game.white.rating})
                              <span className="text-gray-500 text-sm"> White</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <span className={`${
                        game.white.username === currentUser
                          ? game.white.result === 'win' ? 'text-green-600' : 'text-red-600'
                          : game.black.result === 'win' ? 'text-green-600' : 'text-red-600'
                      } text-xl`}>
                        {game.white.username === currentUser
                          ? game.white.result === 'win' ? 'Win' : 'Loss'
                          : game.black.result === 'win' ? 'Win' : 'Loss'}
                      </span>
                      
                      <span className="text-gray-500 text-xs">|</span>
                      <span className="text-gray-500 text-sm">
                        {game.white.username === currentUser ? game.white.rating : game.black.rating}
                      </span>
                    </div>

                    <div className="absolute top-2 left-2 flex items-center space-x-2">
                      {renderTimeControlIcon(game.time_class)}
                    </div>

                    <div className="absolute bottom-2 right-2 text-xs text-gray-500">
                      {new Date(game.end_time * 1000).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MyGames;
