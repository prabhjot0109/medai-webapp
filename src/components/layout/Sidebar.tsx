import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, MessageCircle, LayoutDashboard, Activity, User, Settings, ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react';
import favicon from '../../assets/favicon.png';
import { useTheme } from '../../context/ThemeContext';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  isCollapsed: boolean;
  toggleCollapsed: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, isCollapsed, toggleCollapsed }) => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  
  const sidebarItems = [
    { 
      icon: <Home size={22} />, 
      label: 'Home', 
      path: '/health-dashboard',
      description: 'Health metrics and checkups' 
    },
    { 
      icon: <MessageCircle size={22} />, 
      label: 'Chat', 
      path: '/chat',
      description: 'AI health assistant' 
    },
    { 
      icon: <LayoutDashboard size={22} />, 
      label: 'Dashboard', 
      path: '/dashboard',
      description: 'Health overview' 
    },
    { 
      icon: <Activity size={22} />, 
      label: 'Activities', 
      path: '/activities',
      description: 'Previous analysis reports' 
    },
    { 
      icon: <User size={22} />, 
      label: 'Profile', 
      path: '/profile',
      description: 'Account settings' 
    }
  ];
  
  return (
    <div 
      className={`fixed inset-y-0 left-0 z-50 ${isCollapsed ? 'w-16' : 'w-64'} ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-white'
      } shadow-lg transform transition-all duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} p-4 ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
        } border-b`}>
          {!isCollapsed && (
            <Link to="/" className={`flex items-center space-x-2 ${
              theme === 'dark' ? 'text-primary-400' : 'text-primary-600'
            }`}>
              <img src={favicon} alt="Med.ai Logo" className="w-8 h-8 rounded-full" />
              <span className="text-xl font-bold font-heading">Med.ai</span>
            </Link>
          )}
          {isCollapsed && (
            <Link to="/" className="flex items-center justify-center">
              <img src={favicon} alt="Med.ai Logo" className="w-8 h-8 rounded-full" />
            </Link>
          )}
          {!isCollapsed && (
            <button 
              onClick={toggleSidebar}
              className={`p-2 rounded-full ${
                theme === 'dark' ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'
              } transition-colors duration-200 lg:hidden`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        
        {/* Sidebar Menu Items */}
        <div className={`flex flex-col flex-grow py-6 ${isCollapsed ? 'px-2' : 'px-4'} space-y-1 overflow-y-auto`}>
          {sidebarItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex ${isCollapsed ? 'justify-center' : 'items-center'} ${isCollapsed ? 'p-3' : 'p-3'} transition-colors duration-200`}
            >
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                location.pathname === item.path 
                  ? theme === 'dark' 
                      ? 'bg-primary-900/30 text-primary-400' 
                      : 'bg-primary-100 text-primary-600'
                  : theme === 'dark'
                      ? 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}>
                {item.icon}
              </div>
              {!isCollapsed && (
                <div className="ml-4">
                  <p className={`font-medium ${
                    location.pathname === item.path
                      ? theme === 'dark' ? 'text-primary-400' : 'text-primary-600'
                      : theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>{item.label}</p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>{item.description}</p>
                </div>
              )}
            </Link>
          ))}
        </div>
        
        {/* Bottom Section with Toggle Theme & Settings */}
        <div className={`p-4 ${isCollapsed ? 'flex flex-col items-center' : ''} ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
        } border-t space-y-2`}>
          {/* Theme toggle button */}
          <button 
            onClick={toggleTheme}
            className={`${isCollapsed ? 'w-10 h-10' : 'p-3'} flex items-center ${isCollapsed ? 'justify-center' : ''} ${
              theme === 'dark' 
                ? 'text-gray-400 hover:bg-gray-800 hover:text-gray-200' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            } transition-colors duration-200 rounded-full`}
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-full">
              {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
            </div>
            {!isCollapsed && <span className="ml-3">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>
          
          {/* Toggle collapse button */}
          <button 
            onClick={toggleCollapsed}
            className={`${isCollapsed ? 'w-10 h-10' : 'p-3'} flex items-center ${isCollapsed ? 'justify-center' : ''} ${
              theme === 'dark' 
                ? 'text-gray-400 hover:bg-gray-800 hover:text-gray-200' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            } transition-colors duration-200 rounded-full`}
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-full">
              {isCollapsed ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
            </div>
            {!isCollapsed && <span className="ml-3">Collapse</span>}
          </button>
          
          {/* Show settings only in expanded mode */}
          {!isCollapsed && (
            <Link
              to="/settings"
              className={`flex items-center p-3 transition-colors duration-200 ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:bg-gray-800 hover:text-gray-200' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full">
                <Settings size={22} />
              </div>
              <div className="ml-4">
                <p className="font-medium">Settings</p>
                <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>App preferences</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 