
import React from 'react';
import { Link } from 'react-router-dom';
import {
  Grid,
  Activity,
  Settings,
  LogOut,
  PlayCircle,
  LayoutDashboard
} from 'lucide-react';

const Sidebar = ({ isOpen }) => {
  let currentGame = null;

  try {
    currentGame = JSON.parse(
      localStorage.getItem('currentAnalysisGame')
    );
  } catch (error) {
    console.warn('No valid analysis game found.');
  }

  const analysisPath = currentGame?.uuid
    ? `/analysisBoard/${currentGame.uuid}`
    : '/myGames';

  const SidebarItem = ({ icon: Icon, text, to }) => {
    return (
      <Link
        to={to}
        className="flex items-center p-2 hover:bg-purple-100 rounded-lg cursor-pointer group"
      >
        <Icon className="w-5 h-5 text-gray-600 group-hover:text-purple-700" />
        {isOpen && (
          <span className="ml-3 text-gray-700 group-hover:text-purple-700">
            {text}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-14 h-[calc(100vh-3.5rem)] bg-white shadow-lg transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-16'
      } z-40`}
    >
      <nav className="p-4 space-y-2">
        <SidebarItem
          icon={LayoutDashboard}
          text="Dashboard"
          to="/dashboard"
        />

        <SidebarItem
          icon={Grid}
          text="Analysis Board"
          to={analysisPath}
        />

        <SidebarItem
          icon={Activity}
          text="Training"
          to="/training"
        />

        <div className="border-t border-gray-200 my-4"></div>

        <SidebarItem
          icon={PlayCircle}
          text="My Games"
          to="/myGames"
        />

        <div className="border-t border-gray-200 my-4"></div>

        <SidebarItem
          icon={Settings}
          text="Settings"
          to="/settings"
        />

        <SidebarItem
          icon={LogOut}
          text="Logout"
          to="/login"
        />
      </nav>
    </aside>
  );
};

export default Sidebar;
