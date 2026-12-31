import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Timer,
  Brain,
  SkipBack,
  Play,
  SkipForward,
  RotateCcw,
  Clock,
  User,
  Dog,
} from "lucide-react";
import { Chessboard } from "react-chessboard";
import { parse } from "pgn-parser";
import { Chess } from "chess.js";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import httpService from "../services/HttpService";
import ApiEndpoints from "../constants/ApiEndpoints";
import { getUserDataByUID, readDocumentById, createDocument } from "../services/CRUDService";
import { auth } from "../services/Firebase";

const ChessAnalysis = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [gameData, setGameData] = useState(null);
  const [analysisData, setAnalysisData] = useState([]);
  const [evalHistory, setEvalHistory] = useState([]);
  const [boardPosition, setBoardPosition] = useState("start");
  const [moveIndex, setMoveIndex] = useState(-1);
  const [pgnMoves, setPgnMoves] = useState([]);
  const [chessGame, setChessGame] = useState(new Chess());
  const [capturedPieces, setCapturedPieces] = useState({ white: [], black: [] });
  const [moveHistory, setMoveHistory] = useState([]);
  const [userSettings, setUserSettings] = useState({
    lightSquareColor: "#ffffff",
    darkSquareColor: "#000000",
  });
  const [currentTopMoves, setCurrentTopMoves] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  var isFirstRun = true;

  const pieceSymbols = {
    p: "♟",
    n: "♞",
    b: "♝",
    r: "♜",
    q: "♛",
    k: "♚",
  };

  const pieceValues = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
  };

  const calculateMaterialDifference = (pieces) => {
    return pieces.reduce((total, piece) => {
      const value = pieceValues[piece.toLowerCase()] || 0;
      return total + value;
    }, 0);
  };

  // Function to rebuild the game state up to a specific move
  const rebuildGameToMove = (moveIdx) => {
    const game = new Chess();
    const captured = { white: [], black: [] };

    // Replay all moves up to the target index
    for (let i = 0; i <= moveIdx; i++) {
      const move = pgnMoves[i];
      if (move) {
        const moveResult = game.move(move.move);
        if (moveResult && moveResult.captured) {
          const capturedBy = moveResult.color === 'w' ? 'white' : 'black';
          captured[capturedBy].push(moveResult.captured);
        }
      }
    }

    return captured;
  };

  useEffect(() => {
    const fetchGameDataAndAnalyze = async () => {
      if (isFirstRun) {
        isFirstRun = false;
        setIsLoading(true);
        try {
          const savedGameData = localStorage.getItem("currentAnalysisGame");
          if (!savedGameData) {
            navigate("/myGames");
            return;
          }

          const parsedGameData = JSON.parse(savedGameData);
          if (parsedGameData.uuid !== gameId) {
            navigate("/myGames");
            return;
          }

          setGameData(parsedGameData);

          const pgn = parsedGameData.pgn;
          const parsedPgn = parse(pgn);
          setPgnMoves(parsedPgn[0].moves);

          // Try to fetch existing analysis from Firebase
          const existingAnalysis = await readDocumentById('gameAnalysis', gameId);
          const user = await getUserDataByUID();

          if (existingAnalysis) {
            // Use stored analysis
            setAnalysisData(existingAnalysis.analysis);
            const evaluations = existingAnalysis.analysis.map((position, index) => ({
              move: index,
              eval: position.evaluation,
            }));
            setEvalHistory(evaluations);

            if (existingAnalysis.analysis.length > 0) {
              setCurrentTopMoves(existingAnalysis.analysis[0].topMoves);
            }
            if (user?.settings) {
            setUserSettings({
              lightSquareColor: user.settings.whiteSquareColor,
              darkSquareColor: user.settings.blackSquareColor,
            });
          }

          } else {
            // No stored analysis found, perform new analysis
            
            if (user?.settings) {
              

              const analysisPayload = {
                pgn: pgn,
                depth: user.settings.engineDepth,
                engine: user.settings.engine.toLowerCase(),
              };

              const response = await httpService.post(
                ApiEndpoints.GAME.ANALYSE_GAME,
                analysisPayload
              );

              // Store analysis in Firebase
              await createDocument('gameAnalysis', gameId, {
                analysis: response.data,
                pgn: pgn,
                userId: auth.currentUser?.email,
                createdAt: new Date().toISOString(),
                gameMetadata: {
                  white: parsedGameData.white,
                  black: parsedGameData.black,
                  timeControl: parsedGameData.timeControl,
                }
              });

              setAnalysisData(response.data);
              const evaluations = response.data.map((position, index) => ({
                move: index,
                eval: position.evaluation,
              }));
              setEvalHistory(evaluations);

              if (response.data.length > 0) {
                setCurrentTopMoves(response.data[0].topMoves);
              }
            }
          }

          setBoardPosition("start");
          chessGame.reset();
          setCapturedPieces({ white: [], black: [] });
        } catch (error) {
          console.error("Error loading game data:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchGameDataAndAnalyze();
  }, [gameId, navigate]);
  const handleMoveChange = (index) => {
    if (index >= -1 && index < pgnMoves.length) {
      const game = new Chess();
      
      if (index >= 0) {
        const movesToApply = pgnMoves.slice(0, index + 1);
        movesToApply.forEach(move => game.move(move.move));
        
        // Rebuild captured pieces state
        const newCapturedPieces = rebuildGameToMove(index);
        setCapturedPieces(newCapturedPieces);
      } else {
        // Reset captured pieces if we're at the start
        setCapturedPieces({ white: [], black: [] });
      }

      setChessGame(game);
      setBoardPosition(game.fen());
      setMoveIndex(index);

      if (analysisData[index + 1]) {
        setCurrentTopMoves(analysisData[index + 1].topMoves);
      }
    }
  };

  const formatTimeControl = (timeControl) => {
    const minutes = Math.floor(timeControl / 60);
    const seconds = timeControl % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const handleSkipBack = () => moveIndex >= 0 && handleMoveChange(moveIndex - 1);
  const handleSkipForward = () => moveIndex < pgnMoves.length - 1 && handleMoveChange(moveIndex + 1);
  const handlePlay = () => moveIndex < pgnMoves.length - 1 && handleMoveChange(moveIndex + 1);
  const handleReset = () => handleMoveChange(-1);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-gray-600">Analyzing game...</div>
      </div>
    );
  }

  if (!gameData) return null;
  const calculateNetMaterialDifference = (whitePieces, blackPieces) => {
    const whiteValue = whitePieces.reduce((total, piece) => {
      return total + (pieceValues[piece.toLowerCase()] || 0);
    }, 0);
    
    const blackValue = blackPieces.reduce((total, piece) => {
      return total + (pieceValues[piece.toLowerCase()] || 0);
    }, 0);

    return { 
      netDifference: Math.abs(whiteValue - blackValue),
      advantage: whiteValue > blackValue ? 'white' : whiteValue < blackValue ? 'black' : null
    };
  };

  const materialDifference = calculateNetMaterialDifference(capturedPieces.white, capturedPieces.black);


  const playerNames = gameData.shouldFlip
    ? { white: gameData.black.username, black: gameData.white.username }
    : { white: gameData.white.username, black: gameData.black.username };

  const playerElo = gameData.shouldFlip
    ? { white: gameData.black.rating, black: gameData.white.rating }
    : { white: gameData.white.rating, black: gameData.black.rating };

  const currentEval = evalHistory[moveIndex + 1]?.eval || 0;
  const evalPercentage = Math.min(Math.max(((currentEval + 2) / 4) * 100, 0), 100);
  const displayEval = currentEval.toFixed(1);

  const whiteMaterial = calculateMaterialDifference(capturedPieces.white);
  const blackMaterial = calculateMaterialDifference(capturedPieces.black);
  return (
    <div className="container mx-auto p-4 space-y-1">
      <div className="grid grid-cols-12 gap-4">
        {/* Left section with eval bar and chess board */}
        <div className="col-span-6 flex gap-4">
        <div className="w-8 h-[100%] bg-white rounded-lg shadow-md">
            <div className="p-1 h-full">
              <div className="h-full bg-purple-600 rounded relative">
                <div
                  className="absolute w-full bg-gray-100 rounded "
                  style={{
                    height: `${Math.min(98, Math.max(2, evalPercentage))}%`,
                    bottom: gameData.shouldFlip ? `${100 - Math.min(98, Math.max(2, evalPercentage))}%` : '0',
                    transition: "all 0.3s ease-in-out",
                  }}
                />
                <div
                  className="absolute w-full text-center text-xs font-medium"
                  style={{
                    bottom: !gameData.shouldFlip ? '2px' : 'auto',
                    top: !gameData.shouldFlip ? 'auto' : '2px',
                    color: 'black'
                  }}
                >
                  {displayEval}
                </div>
              </div>
            </div>
          </div>

          {/* Chess board card */}
          <div className="h-[100%] flex-1 bg-white rounded-lg shadow-md">
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {playerNames.black} ({playerElo.black})
                  </span>
                  <div className="flex items-center gap-1 text-sm">
                    {capturedPieces.white.map((piece, index) => (
                      <span key={`${piece}-${index}`} className="text-lg">
                        {pieceSymbols[piece.toLowerCase()]}
                      </span>
                    ))}
                    {materialDifference.advantage === 'white' && (
                      <span className="text-green-600">+{materialDifference.netDifference}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="aspect-square h-full bg-gray-100 rounded">
                <Chessboard
                  position={boardPosition}
                  customArrowColor="#9333ea"
                  animationDuration={150}
                  boardOrientation={gameData.shouldFlip ? "black" : "white"}
                  customDarkSquareStyle={{
                    backgroundColor: userSettings.darkSquareColor,
                  }}
                  customLightSquareStyle={{
                    backgroundColor: userSettings.lightSquareColor,
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {playerNames.white} ({playerElo.white})
                  </span>
                  <div className="flex items-center gap-1 text-sm">
                    {capturedPieces.black.map((piece, index) => (
                      <span key={`${piece}-${index}`} className="text-lg">
                        {pieceSymbols[piece.toLowerCase()]}
                      </span>
                    ))}
                    {materialDifference.advantage === 'black' && (
                      <span className="text-green-600">+{materialDifference.netDifference}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{formatTimeControl(gameData.timeControl)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Right section with analysis */}
        <div className="h-[100%] col-span-6 bg-white rounded-lg shadow-md flex flex-col">
          <div className="p-3 border-b">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Analysis by</p>
                <p className="font-medium">CheckWise</p>
              </div>
            </div>
          </div>

          {/* Chat bubble for description */}
          <div className="p-3 flex items-start gap-3">
          
          <img src='/images/knight.jpg' alt="Chess"  
          />
            {analysisData[moveIndex + 1]?.description && (
              <div className="flex flex-col items-start mt-4" >
                <div className="bg-gray-100 p-3 rounded-lg max-w-xs relative">
                  <div className="absolute top-0 left-[-10px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-gray-100"></div>
                  <p className="text-sm text-gray-700">
                    {analysisData[moveIndex + 1].description}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Moves list */}
          <div className="flex-1 overflow-auto border-b">
            <div className="p-2 text-sm font-medium sticky top-0 bg-white border-b">
              Top Moves
            </div>
            <div className="divide-y">
              {currentTopMoves.map((move, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{move.move}</span>
                  </div>
                  <span
                    className={
                      move.score > 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {move.score > 0 ? "+" : ""}
                    {move.score.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="p-2 border-t mt-auto">
            <div className="flex justify-center gap-2">
              <button
                className="p-1.5 hover:bg-gray-100 rounded"
                onClick={handleSkipBack}
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                className="p-1.5 hover:bg-gray-100 rounded"
                onClick={handlePlay}
              >
                <Play className="w-4 h-4" />
              </button>
              <button
                className="p-1.5 hover:bg-gray-100 rounded"
                onClick={handleSkipForward}
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button className="p-1.5 hover:bg-gray-100 rounded">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Game progress graph card */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Game Progress</h2>
        </div>
        <div className="p-4">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evalHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="move" />
                <YAxis domain={[-2, 2]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="eval"
                  stroke="#9333ea"
                  strokeWidth={2}
                  dot={{ fill: "#9333ea" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChessAnalysis;
