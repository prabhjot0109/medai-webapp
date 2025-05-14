import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Moon, 
  Sun, 
  Volume2, 
  Bell, 
  Language, 
  Save, 
  RotateCcw, 
  Trash2,
  User,
  Lock,
  Shield,
  MessageCircle,
  Settings
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  
  // Chat settings
  const [voiceInput, setVoiceInput] = useState(true);
  const [voiceOutput, setVoiceOutput] = useState(true);
  const [chatHistory, setChatHistory] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  
  // Accessibility settings
  const [fontSize, setFontSize] = useState('medium');
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  
  // Simulating data clearing
  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all your chat history? This action cannot be undone.')) {
      // Clear local storage or make API call to clear data
      localStorage.removeItem('conversations');
      alert('All chat history has been cleared.');
    }
  };
  
  // Save settings (simulated)
  const handleSaveSettings = () => {
    const settings = {
      voiceInput,
      voiceOutput,
      chatHistory,
      autoSave,
      fontSize,
      highContrast,
      reducedMotion,
      emailNotifications,
      pushNotifications
    };
    
    // Save to localStorage for demonstration
    localStorage.setItem('userSettings', JSON.stringify(settings));
    alert('Settings saved successfully');
  };
  
  // Reset settings to default
  const handleResetSettings = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setVoiceInput(true);
      setVoiceOutput(true);
      setChatHistory(true);
      setAutoSave(true);
      setFontSize('medium');
      setHighContrast(false);
      setReducedMotion(false);
      setEmailNotifications(true);
      setPushNotifications(true);
    }
  };
  
  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-8">
            <Settings size={28} className={`mr-3 ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`} />
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          
          {/* Tabs */}
          <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
            <div className="flex space-x-8">
              <button className={`py-4 px-1 border-b-2 ${theme === 'dark' ? 'border-primary-400 text-primary-400' : 'border-primary-600 text-primary-600'} font-medium`}>
                General
              </button>
              <button className={`py-4 px-1 border-b-0 ${theme === 'dark' ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
                Account
              </button>
              <button className={`py-4 px-1 border-b-0 ${theme === 'dark' ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
                Privacy
              </button>
            </div>
          </div>
          
          {/* Settings Sections */}
          <div className="space-y-12">
            {/* Theme Settings */}
            <section>
              <div className="flex items-center mb-4">
                <h2 className="text-xl font-semibold">Appearance</h2>
              </div>
              
              <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="font-medium mb-1">Theme</h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Choose between light and dark mode
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => theme !== 'light' && toggleTheme()}
                      className={`w-16 h-10 flex items-center justify-center rounded-lg ${
                        theme === 'light' 
                          ? 'bg-primary-100 text-primary-600 ring-2 ring-primary-600' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } transition-colors`}
                    >
                      <Sun size={18} />
                    </button>
                    
                    <button 
                      onClick={() => theme !== 'dark' && toggleTheme()}
                      className={`w-16 h-10 flex items-center justify-center rounded-lg ${
                        theme === 'dark' 
                          ? 'bg-primary-900/30 text-primary-400 ring-2 ring-primary-500' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      } transition-colors`}
                    >
                      <Moon size={18} />
                    </button>
                  </div>
                </div>
                
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                  <div className="mb-4">
                    <h3 className="font-medium mb-1">Font Size</h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Adjust the text size across the application
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-3">
                    {['small', 'medium', 'large'].map((size) => (
                      <button
                        key={size}
                        onClick={() => setFontSize(size)}
                        className={`px-4 py-2 rounded-md capitalize ${
                          fontSize === size
                            ? theme === 'dark' 
                                ? 'bg-primary-900/30 text-primary-400 ring-2 ring-primary-500' 
                                : 'bg-primary-100 text-primary-600 ring-2 ring-primary-600'
                            : theme === 'dark'
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        } transition-colors`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            
            {/* Chat Settings */}
            <section>
              <div className="flex items-center mb-4">
                <MessageCircle size={20} className="mr-2" />
                <h2 className="text-xl font-semibold">Chat Settings</h2>
              </div>
              
              <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Voice Input</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Allow voice commands for chat
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={voiceInput}
                        onChange={() => setVoiceInput(!voiceInput)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Voice Output</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Enable text-to-speech for AI responses
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={voiceOutput}
                        onChange={() => setVoiceOutput(!voiceOutput)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Save Chat History</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Store your conversations for future reference
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={chatHistory}
                        onChange={() => setChatHistory(!chatHistory)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Auto-save Reports</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Automatically save health analysis reports
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={autoSave}
                        onChange={() => setAutoSave(!autoSave)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                </div>
              </div>
            </section>
            
            {/* Accessibility Settings */}
            <section>
              <div className="flex items-center mb-4">
                <User size={20} className="mr-2" />
                <h2 className="text-xl font-semibold">Accessibility</h2>
              </div>
              
              <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">High Contrast</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Increase contrast for better visibility
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={highContrast}
                        onChange={() => setHighContrast(!highContrast)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Reduced Motion</h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Decrease animations throughout the app
                      </p>
                    </div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={reducedMotion}
                        onChange={() => setReducedMotion(!reducedMotion)}
                      />
                      <div className={`relative w-11 h-6 peer-focus:outline-none rounded-full peer ${
                        theme === 'dark' ? 'bg-gray-700 peer-checked:bg-primary-600' : 'bg-gray-200 peer-checked:bg-primary-600'
                      } peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                    </label>
                  </div>
                </div>
              </div>
            </section>
            
            {/* Data Management */}
            <section>
              <div className="flex items-center mb-4">
                <Lock size={20} className="mr-2" />
                <h2 className="text-xl font-semibold">Data Management</h2>
              </div>
              
              <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-1">Clear All Chat History</h3>
                    <p className={`text-sm mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      This will permanently delete all your conversations and cannot be undone
                    </p>
                    <button 
                      onClick={handleClearData}
                      className={`px-4 py-2 rounded-md flex items-center ${
                        theme === 'dark' 
                          ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50' 
                          : 'bg-red-100 text-red-600 hover:bg-red-200'
                      }`}
                    >
                      <Trash2 size={16} className="mr-2" />
                      Clear All Data
                    </button>
                  </div>
                </div>
              </div>
            </section>
            
            {/* Save Settings */}
            <div className="flex flex-wrap justify-end gap-4 mt-8">
              <button 
                onClick={handleResetSettings}
                className={`px-6 py-2.5 rounded-md flex items-center ${
                  theme === 'dark' 
                    ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <RotateCcw size={16} className="mr-2" />
                Reset to Default
              </button>
              
              <button 
                onClick={handleSaveSettings}
                className={`px-6 py-2.5 rounded-md flex items-center ${
                  theme === 'dark' 
                    ? 'bg-primary-600 text-white hover:bg-primary-700' 
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                <Save size={16} className="mr-2" />
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SettingsPage; 