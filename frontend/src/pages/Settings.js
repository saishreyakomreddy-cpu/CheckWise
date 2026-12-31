import React, { useState, useEffect } from "react";
import { updateDocument, readDocumentById } from "../services/CRUDService";
import { auth } from "../services/Firebase";

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [defaultSettings, setDefaultSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError(null);

        const currentUser = auth.currentUser;
        if (!currentUser) {
          throw new Error("User is not logged in.");
        }

        // Fetch user settings by email (used as the document ID)
        const email = currentUser.email;
        const userDoc = await readDocumentById("users", email);

        if (userDoc?.settings) {
          setSettings(userDoc.settings);
        } else {
          // Fallback settings if user settings are not available
          setSettings({
            engine: "Stockfish 17",
            engineDepth: 15,
            whiteSquareColor: "#FFFFFF",
            blackSquareColor: "#000000",
          });
        }

        // Optionally fetch default settings (if required for reset functionality)
        const defaultDoc = await readDocumentById("users", "default");
        if (defaultDoc?.settings) {
          setDefaultSettings(defaultDoc.settings);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        setError("Failed to load settings. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings((prevSettings) => ({
      ...prevSettings,
      [name]: value,
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setError(null);
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("You must be logged in to save settings.");
      }

      const email = currentUser.email;
      await updateDocument("users", email, { settings });
      alert("Settings updated successfully!");
    } catch (err) {
      console.error("Error updating settings:", err);
      setError("Failed to save settings. Please try again.");
    }
  };

  const handleResetToDefault = () => {
    if (defaultSettings) {
      setSettings(defaultSettings);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-purple-400">
            Settings
          </h1>
          <p className="text-gray-500 mt-2">
            Customize your chess experience with these preferences
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Engine Settings */}
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">Engine Settings</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Chess Engine
                  </label>
                  <select
                    name="engine"
                    value={settings.engine}
                    onChange={handleInputChange}
                    className="w-full p-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="Stockfish 17">Stockfish 17</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Analysis Depth: {settings.engineDepth}
                  </label>
                  <input
                    type="range"
                    name="engineDepth"
                    value={settings.engineDepth}
                    onChange={handleInputChange}
                    min="1"
                    max="50"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Higher values provide deeper analysis but take longer to process
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Board Appearance */}
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">Board Appearance</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    White Square Color
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="color"
                      id="whiteSquareColor"
                      name="whiteSquareColor"
                      value={settings.whiteSquareColor}
                      onChange={handleInputChange}
                      className="w-20 h-10 rounded-lg cursor-pointer"
                    />
                    <span className="text-sm text-gray-500">
                      {settings.whiteSquareColor.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Black Square Color
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="color"
                      id="blackSquareColor"
                      name="blackSquareColor"
                      value={settings.blackSquareColor}
                      onChange={handleInputChange}
                      className="w-20 h-10 rounded-lg cursor-pointer"
                    />
                    <span className="text-sm text-gray-500">
                      {settings.blackSquareColor.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          {defaultSettings && (
            <button
              onClick={handleResetToDefault}
              className="px-6 py-3 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
            >
              Reset to Default
            </button>
          )}
          <button
            onClick={handleSaveSettings}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg font-medium shadow-lg hover:shadow-xl hover:from-purple-700 hover:to-purple-600 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
