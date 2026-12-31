import './index.css';
import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Login from './pages/Login';
import Register from "./pages/Register";
import Dashboard from './pages/Dashboard';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ProtectedLayout from './components/ProtectedLayout.js';
import LandingPage from './pages/LandingPage.js';
import AnalysisBoard from './pages/AnalysisBoard.js';
import MyGames from './pages/MyGames'; // Import the MyGames page
import Training from './pages/Training'; // Import the Training page
import Settings from './pages/Settings'; // Import the Settings page

// Layout for all pages
// Layout component
const Layout = ({ children, hideSidebar, hideHeader }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-purple-50 to-gray-100">
      {/* Conditionally render the Header */}
      {!hideHeader && <Header toggleSidebar={!hideSidebar ? () => setSidebarOpen(!isSidebarOpen) : null} />}
      {!hideSidebar && <Sidebar isOpen={isSidebarOpen} />}
      <main
        className={`pt-14 ${!hideSidebar ? (isSidebarOpen ? 'ml-64' : 'ml-16') : ''} transition-all duration-300 min-h-screen`}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};


const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes Without Sidebar and Header */}
        <Route
          path="/"
          element={
            <Layout hideSidebar={true} hideHeader={true}>
              <LandingPage />
            </Layout>
          }
        />
        <Route
          path="/login"
          element={
            <Layout hideSidebar={true} hideHeader={true}>
              <Login />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout hideSidebar={true} hideHeader={true}>
              <Register />
            </Layout>
          }
        />

        {/* Protected Routes With Sidebar and Header */}
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Layout hideSidebar={false} hideHeader={false}>
                <Dashboard />
              </Layout>
            </ProtectedLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedLayout>
              <Layout hideSidebar={false} hideHeader={false}>
                <Settings />
              </Layout>
            </ProtectedLayout>
          }
        />
        <Route
          path="/analysisBoard/:gameId"
          element={
            <ProtectedLayout>
              <Layout hideSidebar={false} hideHeader={false}>
                <AnalysisBoard />
              </Layout>
            </ProtectedLayout>
          }
        />
        <Route
          path="/training"
          element={
            <ProtectedLayout>
              <Layout hideSidebar={false} hideHeader={false}>
                <Training />
              </Layout>
            </ProtectedLayout>
          }
        />
        <Route
          path="/myGames"
          element={
            <ProtectedLayout>
              <Layout hideSidebar={false} hideHeader={false}>
                <MyGames /> {/* My Games page route */}
              </Layout>
            </ProtectedLayout>
          }
        />

        {/* Redirect root to dashboard or login based on auth state */}
        <Route
          path="/"
          element={
            <ProtectedLayout>
              <Navigate to="/dashboard" replace />
            </ProtectedLayout>
          }
        />

        {/* Catch all other routes */}
        <Route
          path="*"
          element={
            <ProtectedLayout>
              <Navigate to="/dashboard" replace />
            </ProtectedLayout>
          }
        />
      </Routes>
    </Router>
  );
};


export default App;
