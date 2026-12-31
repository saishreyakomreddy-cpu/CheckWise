import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Award, Brain, BarChart2, Zap, Cat } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-purple-50 to-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm mt-0 ml-3 fixed w-[96%] z-50 top-6">
        <div className="max-w-7xl mx-auto  px-4 sm:px-6 lg:px-8 ">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Cat className='h-12 w-12 text-purple-700' />
              <span className="ml-2 text-xl font-bold text-purple-700">ChessAI Analysis</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-600 hover:text-purple-700">Login</Link>
              <Link
                to="/register"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Sign up free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Elevate Your Chess Game with AI-Powered Analysis
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Analyze your games, improve your strategies, and track your progress with advanced AI insights and personalized recommendations.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
              >
                Get Started Free
                <ChevronRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-3 bg-white text-purple-600 font-medium rounded-lg border border-purple-600 hover:bg-purple-50 transition-colors"
              >
                Login to Your Account
              </Link>
            </div>
          </div>
          
            <img src='/images/chess.png' alt="Chess" className="h-96 w-96  object-cover rotate-6" 
            />
          
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Advanced Features for Every Player
            </h2> 
            <p className="text-xl text-gray-600">
              Everything you need to analyze, learn, and improve your chess game.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Brain}
              title="AI Game Analysis"
              description="Get detailed insights and improvement suggestions from our advanced AI engine."
            />
            <FeatureCard
              icon={BarChart2}
              title="Progress Tracking"
              description="Track your rating progress and analyze your performance trends over time."
            />
            <FeatureCard
              icon={Award}
              title="Opening Library"
              description="Access a comprehensive library of chess openings and variations."
            />
            <FeatureCard
              icon={Zap}
              title="Real-time Analysis"
              description="Analyze your moves in real-time with instant feedback and suggestions."
            />
            {/* Add more feature cards as needed */}
          </div>
        </div>
      </div>


      {/* Footer */}
      <footer className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">About</h3>
              <p className="text-gray-600">
                ChessAI Analysis is your ultimate companion for chess improvement, 
                providing AI-powered insights and detailed game analysis.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/features" className="text-gray-600 hover:text-purple-700">Features</Link></li>
                <li><Link to="/pricing" className="text-gray-600 hover:text-purple-700">Pricing</Link></li>
                <li><Link to="/contact" className="text-gray-600 hover:text-purple-700">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><Link to="/privacy" className="text-gray-600 hover:text-purple-700">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-gray-600 hover:text-purple-700">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-8 pt-8 text-center text-gray-600">
            <p>© 2024 ChessAI Analysis. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Feature Card Component
const FeatureCard = ({ icon: Icon, title, description }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-purple-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

export default LandingPage;