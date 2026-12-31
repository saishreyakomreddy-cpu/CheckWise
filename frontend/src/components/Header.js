import React, { useState, useEffect } from 'react';
import { Menu, Grid, Settings, User, Cat } from 'lucide-react';
import { auth } from '../services/Firebase';
import { readDocuments, updateDocument } from '../services/CRUDService';

const Header = ({ toggleSidebar }) => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [chessUsername, setChessUsername] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
      fetchChessUsername(currentUser.email); // Fetch based on email
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch Chess.com username from Firestore
  const fetchChessUsername = async (email) => {
    try {
      const documents = await readDocuments('users');
      const userDoc = documents.find((doc) => doc.email === email);

      if (userDoc) {
        setChessUsername(userDoc.chessUsername || '');
        setIsConnected(!!userDoc.chessUsername);
      }
    } catch (error) {
      console.error('Error fetching Chess.com username:', error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle profile dropdown
  const handleProfileClick = () => {
    setDropdownOpen(!isDropdownOpen);
  };

  // Handle input change for Chess.com username
  const handleUsernameChange = (event) => {
    setChessUsername(event.target.value);
  };

  // Handle connecting or updating Chess.com username
  const handleConnectChess = async () => {
    if (chessUsername && user) {
      try {
        // Update Chess.com username in Firestore
        await updateDocument('users', user.email, { chessUsername });
        setIsConnected(true);
        alert(`Chess.com account updated to: ${chessUsername}`);
        setDropdownOpen(false);
        window.location.reload();
      } catch (error) {
        console.error('Error saving Chess.com username:', error);
        alert('Failed to save the username. Please try again.');
      }
    } else {
      alert('Please enter a Chess.com username.');
    }
  };

  // Handle sign-out
  const handleSignOut = () => {
    auth.signOut()
      .then(() => {
        setUser(null);
        setIsConnected(false);
        setChessUsername('');
        setDropdownOpen(false);
        alert('You have been signed out.');
      })
      .catch((error) => {
        console.error('Error signing out:', error);
      });
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-purple-100 rounded-lg"
          >
            <Menu className="w-6 h-6 text-purple-700" />
          </button>
          <div className="flex items-center space-x-2">
            <Cat className="w-8 h-8 text-purple-700" />
            <h1 className="text-xl font-bold text-purple-700">CheckWise</h1>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            className="p-2 hover:bg-purple-100 rounded-full"
            onClick={() => window.location.href = '/settings'}
          >
            <Settings className="w-5 h-5 text-gray-600" />
          </button>
          <div className="relative">
            <button
              className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center"
              onClick={handleProfileClick}
            >
              <User className="w-5 h-5 text-purple-700" />
            </button>
            {isDropdownOpen && !loading && (
              <div className="absolute right-0 mt-2 w-96 bg-white border rounded-lg shadow-lg p-4">
                <div className="space-y-3">
                  {isConnected ? (
                    <div className="text-sm text-gray-700">
                      <p>Connected to Chess.com as <strong>{chessUsername}</strong></p>
                      <button
                        onClick={() => setIsConnected(false)}
                        className="mt-2 w-full py-3 px-5 bg-yellow-500 text-white rounded-lg shadow-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      >
                        Change Chess.com Username
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col">
                        <label htmlFor="chessUsername" className="text-sm text-gray-600">
                          Chess.com Username
                        </label>
                        <input
                          id="chessUsername"
                          type="text"
                          value={chessUsername}
                          onChange={handleUsernameChange}
                          className="mt-1 p-3 border border-gray-300 rounded-md w-full focus:ring-2 focus:ring-purple-500"
                          placeholder="Enter username"
                        />
                      </div>
                      <button
                        onClick={handleConnectChess}
                        className="w-full mt-3 py-3 px-5 bg-purple-600 text-white rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        Connect Chess.com Account
                      </button>
                    </>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="w-full mt-3 py-3 px-5 bg-red-600 text-white rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
            {loading && <div className="absolute right-0 mt-2 w-96 bg-white border rounded-lg shadow-lg p-4">Loading...</div>}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
