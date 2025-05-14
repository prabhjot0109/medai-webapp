import React, { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, FileText, Plus, Download } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
}

// Define props for chat actions that will be passed from the ChatPage component
export interface ChatActions {
  showConversationsList: boolean;
  setShowConversationsList: (show: boolean) => void;
  startNewChat: () => void;
  exportChat: () => void;
  messagesExist: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [chatActions, setChatActions] = useState<ChatActions | null>(null);
  
  // Use localStorage to persist sidebar collapsed state
  useEffect(() => {
    const savedState = localStorage.getItem('sidebarCollapsed');
    if (savedState) {
      setIsSidebarCollapsed(savedState === 'true');
    }
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  
  const toggleSidebarCollapsed = () => {
    const newState = !isSidebarCollapsed;
    setIsSidebarCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', String(newState));
  };
  
  // Check if the current path is a workspace page where we should show the sidebar
  const isWorkspacePage = ['/health-dashboard', '/chat', '/dashboard', '/activities', '/profile', '/settings'].includes(location.pathname);
  const isChatPage = location.pathname === '/chat';
  
  // This function will be called by the ChatPage to provide its action functions
  const registerChatActions = (actions: ChatActions) => {
    console.log("Layout received chat actions:", actions);
    setChatActions(actions);
  };
  
  // Add this property to the rendered children if we're on the chat page
  const childrenWithProps = isChatPage
    ? React.cloneElement(children as React.ReactElement, { 
        registerChatActions: registerChatActions 
      })
    : children;
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-300">
      {isWorkspacePage ? (
        <div className="flex h-screen overflow-hidden">
          <Sidebar 
            isOpen={isSidebarOpen} 
            toggleSidebar={toggleSidebar} 
            isCollapsed={isSidebarCollapsed}
            toggleCollapsed={toggleSidebarCollapsed}
          />
          
          <div className={`flex flex-col flex-1 ${isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'} transition-all duration-300`}>
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <button
                  onClick={toggleSidebar}
                  className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors duration-200 lg:hidden"
                >
                  <Menu size={24} />
                </button>
                <div className="flex-1 px-4 lg:px-6">
                  <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {location.pathname === '/health-dashboard' && 'Health Dashboard'}
                    {location.pathname === '/chat' && 'AI Health Assistant'}
                    {location.pathname === '/dashboard' && 'Dashboard'}
                    {location.pathname === '/activities' && 'Activities'}
                    {location.pathname === '/profile' && 'Profile'}
                    {location.pathname === '/settings' && 'Settings'}
                  </h1>
                </div>
              </div>
              
              {/* Chat action buttons - only shown on chat page and when actions are available */}
              {isChatPage && (
                <div className="flex items-center space-x-4">
                  {chatActions ? (
                    <>
                      <button
                        onClick={chatActions.setShowConversationsList}
                        className="flex items-center space-x-2 px-4 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105"
                        style={{ 
                          backgroundColor: theme === 'dark' ? '#3B82F6' : '#3B82F6',
                          color: '#FFFFFF'
                        }}
                        title="Chat History"
                      >
                        <FileText size={20} />
                        <span className="ml-1">History</span>
                      </button>
                      
                      <button
                        onClick={chatActions.startNewChat}
                        className="flex items-center space-x-2 px-4 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105"
                        style={{ 
                          backgroundColor: theme === 'dark' ? '#3B82F6' : '#3B82F6',
                          color: '#FFFFFF'
                        }}
                        title="New Chat"
                      >
                        <Plus size={20} />
                        <span className="ml-1">New Chat</span>
                      </button>
                      
                      {chatActions.messagesExist && (
                        <button
                          onClick={chatActions.exportChat}
                          className="flex items-center space-x-2 px-4 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105"
                          style={{ 
                            backgroundColor: theme === 'dark' ? '#3B82F6' : '#3B82F6',
                            color: '#FFFFFF'
                          }}
                          title="Export Chat"
                        >
                          <Download size={20} />
                          <span className="ml-1">Export</span>
                        </button>
                      )}
                    </>
                  ) : (
                    // Simple fallback buttons that don't rely on chatActions
                    <>
                      <button
                        className="flex items-center space-x-2 px-4 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105"
                        style={{ 
                          backgroundColor: theme === 'dark' ? '#3B82F6' : '#3B82F6',
                          color: '#FFFFFF'
                        }}
                        onClick={() => {
                          // Dispatch a custom event that ChatPage will listen for
                          const event = new CustomEvent('medai:toggle-drawer');
                          window.dispatchEvent(event);
                        }}
                      >
                        <FileText size={20} />
                        <span className="ml-1">History</span>
                      </button>
                    
                      <button
                        onClick={() => {
                          // Dispatch a custom event that ChatPage will listen for
                          const event = new CustomEvent('medai:new-chat');
                          window.dispatchEvent(event);
                        }}
                        className="flex items-center space-x-2 px-4 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105"
                        style={{ 
                          backgroundColor: theme === 'dark' ? '#3B82F6' : '#3B82F6',
                          color: '#FFFFFF'
                        }}
                      >
                        <Plus size={20} />
                        <span className="ml-1">New Chat</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            
            <main className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  {childrenWithProps}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      ) : (
        <>
          <Header />
          <main className="flex-grow">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
          <Footer />
        </>
      )}
    </div>
  );
};

export default Layout;