import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter, 
  Search, 
  ChevronDown, 
  Check, 
  X,
  BarChart2,
  Activity,
  Heart,
  Brain,
  Dna
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Report {
  id: string;
  title: string;
  date: string;
  type: 'health_metrics' | 'checkup' | 'analysis' | 'genetic' | 'nutrition';
  status: 'completed' | 'processing' | 'scheduled';
  previewUrl?: string;
  downloadUrl?: string;
}

const sampleReports: Report[] = [
  {
    id: '1',
    title: 'Monthly Health Assessment',
    date: '2024-05-10',
    type: 'health_metrics',
    status: 'completed',
    previewUrl: '#',
    downloadUrl: '#'
  },
  {
    id: '2',
    title: 'Annual Physical Checkup Analysis',
    date: '2024-04-22',
    type: 'checkup',
    status: 'completed',
    previewUrl: '#',
    downloadUrl: '#'
  },
  {
    id: '3',
    title: 'Sleep Pattern Analysis',
    date: '2024-04-15',
    type: 'analysis',
    status: 'completed',
    previewUrl: '#',
    downloadUrl: '#'
  },
  {
    id: '4',
    title: 'Cardiovascular Health Review',
    date: '2024-03-28',
    type: 'health_metrics',
    status: 'completed',
    previewUrl: '#',
    downloadUrl: '#'
  },
  {
    id: '5',
    title: 'Nutrition Plan and Recommendations',
    date: '2024-03-10',
    type: 'nutrition',
    status: 'completed',
    previewUrl: '#',
    downloadUrl: '#'
  },
  {
    id: '6',
    title: 'Genetic Predisposition Analysis',
    date: '2024-02-15',
    type: 'genetic',
    status: 'processing',
    previewUrl: '#'
  },
  {
    id: '7',
    title: 'Upcoming Quarterly Assessment',
    date: '2024-06-15',
    type: 'checkup',
    status: 'scheduled'
  }
];

const ActivitiesPage: React.FC = () => {
  const { theme } = useTheme();
  const [reports, setReports] = useState<Report[]>(sampleReports);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<{
    type: string[];
    status: string[];
  }>({
    type: [],
    status: []
  });

  // Filter reports based on search query and active filters
  const filteredReports = reports.filter(report => {
    // Search filter
    const matchesSearch = report.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Type filter
    const matchesType = activeFilters.type.length === 0 || activeFilters.type.includes(report.type);
    
    // Status filter
    const matchesStatus = activeFilters.status.length === 0 || activeFilters.status.includes(report.status);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  // Toggle filter selection
  const toggleFilter = (category: 'type' | 'status', value: string) => {
    setActiveFilters(prev => {
      const currentFilters = [...prev[category]];
      
      if (currentFilters.includes(value)) {
        return {
          ...prev,
          [category]: currentFilters.filter(item => item !== value)
        };
      } else {
        return {
          ...prev,
          [category]: [...currentFilters, value]
        };
      }
    });
  };

  // Clear all filters
  const clearFilters = () => {
    setActiveFilters({
      type: [],
      status: []
    });
    setSearchQuery('');
  };

  // Get icon based on report type
  const getReportIcon = (type: string) => {
    switch (type) {
      case 'health_metrics':
        return <BarChart2 size={18} className="text-blue-500" />;
      case 'checkup':
        return <Activity size={18} className="text-green-500" />;
      case 'analysis':
        return <Brain size={18} className="text-purple-500" />;
      case 'genetic':
        return <Dna size={18} className="text-yellow-500" />;
      case 'nutrition':
        return <Heart size={18} className="text-red-500" />;
      default:
        return <FileText size={18} className="text-gray-500" />;
    }
  };

  // Get status badge styles
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            <Check size={12} className="mr-1" />
            Completed
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            <svg className="w-3 h-3 mr-1 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing
          </span>
        );
      case 'scheduled':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
            <Calendar size={12} className="mr-1" />
            Scheduled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div className="w-full lg:w-64 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className={`block w-full pl-10 pr-3 py-2 border ${
                theme === 'dark' ? 'border-gray-700 bg-gray-800 text-white' : 'border-gray-300 bg-white text-gray-900'
              } rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500`}
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                className={`flex items-center px-4 py-2 ${
                  theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } rounded-md`}
              >
                <Filter size={16} className="mr-2" />
                <span>Filter</span>
                <ChevronDown size={16} className="ml-2" />
              </button>
              
              {filterMenuOpen && (
                <div className={`absolute right-0 mt-2 w-64 ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                } rounded-md shadow-lg z-10 p-4 border`}>
                  <div className="mb-4">
                    <h3 className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Report Type</h3>
                    <div className="space-y-2">
                      {['health_metrics', 'checkup', 'analysis', 'genetic', 'nutrition'].map((type) => (
                        <label key={type} className="flex items-center">
                          <input
                            type="checkbox"
                            className={`rounded border-gray-300 dark:border-gray-600 ${
                              theme === 'dark' ? 'bg-gray-700' : 'bg-white'
                            } text-primary-600 focus:ring-primary-500`}
                            checked={activeFilters.type.includes(type)}
                            onChange={() => toggleFilter('type', type)}
                          />
                          <span className={`ml-2 text-sm ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          } capitalize`}>
                            {type.replace('_', ' ')}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h3 className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Status</h3>
                    <div className="space-y-2">
                      {['completed', 'processing', 'scheduled'].map((status) => (
                        <label key={status} className="flex items-center">
                          <input
                            type="checkbox"
                            className={`rounded border-gray-300 dark:border-gray-600 ${
                              theme === 'dark' ? 'bg-gray-700' : 'bg-white'
                            } text-primary-600 focus:ring-primary-500`}
                            checked={activeFilters.status.includes(status)}
                            onChange={() => toggleFilter('status', status)}
                          />
                          <span className={`ml-2 text-sm ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          } capitalize`}>
                            {status}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <button
                      onClick={clearFilters}
                      className={`text-sm ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      Clear filters
                    </button>
                    <button
                      onClick={() => setFilterMenuOpen(false)}
                      className={`text-sm ${theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-700'}`}
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <button className={`flex items-center px-4 py-2 ${
              theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } rounded-md`}>
              <Calendar size={16} className="mr-2" />
              <span>Date</span>
            </button>
          </div>
        </div>
        
        {/* Active filters display */}
        {(activeFilters.type.length > 0 || activeFilters.status.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Active filters:</span>
            
            {activeFilters.type.map(type => (
              <span key={type} className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${
                theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-800'
              }`}>
                {type.replace('_', ' ')}
                <button 
                  onClick={() => toggleFilter('type', type)}
                  className={`ml-1 ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            
            {activeFilters.status.map(status => (
              <span key={status} className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${
                theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-800'
              }`}>
                {status}
                <button 
                  onClick={() => toggleFilter('status', status)}
                  className={`ml-1 ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            
            <button 
              onClick={clearFilters}
              className={`text-xs ${theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-500'} hover:underline`}
            >
              Clear all
            </button>
          </div>
        )}
        
        {/* Reports grid */}
        {filteredReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                } rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      {getReportIcon(report.type)}
                      <h3 className={`ml-2 text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {report.title}
                      </h3>
                    </div>
                    {getStatusBadge(report.status)}
                  </div>
                  
                  <p className={`mt-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Generated on {new Date(report.date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  
                  <div className="mt-6 flex justify-between">
                    {report.previewUrl && (
                      <a 
                        href={report.previewUrl} 
                        className={`text-sm ${theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-700'} flex items-center`}
                      >
                        <FileText size={16} className="mr-1" />
                        Preview
                      </a>
                    )}
                    
                    {report.downloadUrl && (
                      <a 
                        href={report.downloadUrl} 
                        className={`text-sm ${theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-700'} flex items-center`}
                      >
                        <Download size={16} className="mr-1" />
                        Download PDF
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className={`${
            theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          } rounded-lg shadow-sm border p-8 text-center`}>
            <FileText size={48} className={`mx-auto ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`} />
            <h3 className={`mt-4 text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>No reports found</h3>
            <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {searchQuery || activeFilters.type.length > 0 || activeFilters.status.length > 0 
                ? "Try changing your search or filter criteria."
                : "You don't have any health reports yet. Start by completing a health assessment."}
            </p>
            {(searchQuery || activeFilters.type.length > 0 || activeFilters.status.length > 0) && (
              <button
                onClick={clearFilters}
                className={`mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${
                  theme === 'dark' 
                    ? 'text-primary-400 bg-primary-900/20 dark:hover:bg-primary-900/30' 
                    : 'text-primary-600 bg-primary-50 hover:bg-primary-100'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500`}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ActivitiesPage; 