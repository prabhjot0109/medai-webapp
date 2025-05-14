import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Filter, FileSpreadsheet, Download, Upload, Plus, Trash, ChevronDown, 
  ChevronRight, User, Activity, HeartPulse, BarChart2, AlertCircle } from 'lucide-react';

// Define types for our health data
interface HealthMetric {
  id: number;
  name: string;
  value: string | number;
  date: string;
  status: 'normal' | 'warning' | 'critical';
  notes?: string;
}

interface CheckupRecord {
  id: number;
  type: string;
  date: string;
  duration: string;
  status: 'completed' | 'scheduled';
  results?: string;
  doctor?: string;
}

// Sample data
const initialHealthMetrics: HealthMetric[] = [
  { id: 1, name: 'Blood Pressure', value: '120/80', date: '05/14/24', status: 'normal' },
  { id: 2, name: 'Heart Rate', value: '72 bpm', date: '05/14/24', status: 'normal' },
  { id: 3, name: 'Cholesterol', value: '185 mg/dL', date: '04/15/24', status: 'normal' },
  { id: 4, name: 'Blood Sugar', value: '145 mg/dL', date: '05/12/24', status: 'warning' },
  { id: 5, name: 'Weight', value: '165 lbs', date: '05/14/24', status: 'normal' },
  { id: 6, name: 'BMI', value: 24.2, date: '05/14/24', status: 'normal' },
];

const initialCheckups: CheckupRecord[] = [
  { id: 1, type: 'Annual Physical', date: '04/15/24', duration: '45d', status: 'completed', doctor: 'Dr. Johnson' },
  { id: 2, type: 'Dental Checkup', date: '03/20/24', duration: '20d', status: 'completed', doctor: 'Dr. Miller' },
  { id: 3, type: 'Blood Work', date: '04/15/24', duration: '2d', status: 'completed' },
  { id: 4, type: 'Cardiology Consult', date: '06/05/24', duration: '30d', status: 'scheduled', doctor: 'Dr. Smith' },
  { id: 5, type: 'Eye Exam', date: '02/08/24', duration: '35d', status: 'completed', doctor: 'Dr. Chen' },
  { id: 6, type: 'Nutritionist', date: '06/20/24', duration: '40d', status: 'scheduled', doctor: 'Dr. Adams' },
];

const HealthDashboard: React.FC = () => {
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>(initialHealthMetrics);
  const [checkups, setCheckups] = useState<CheckupRecord[]>(initialCheckups);
  const [expandedSection, setExpandedSection] = useState<'metrics' | 'checkups' | null>('metrics');
  const [selectedRows, setSelectedRows] = useState<Record<string, number[]>>({ metrics: [], checkups: [] });
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; visible: boolean; type: string }>({
    x: 0,
    y: 0,
    visible: false,
    type: '',
  });

  const toggleSection = (section: 'metrics' | 'checkups') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const toggleRowSelection = (type: 'metrics' | 'checkups', id: number) => {
    setSelectedRows(prev => {
      const newSelected = { ...prev };
      if (newSelected[type].includes(id)) {
        newSelected[type] = newSelected[type].filter(rowId => rowId !== id);
      } else {
        newSelected[type] = [...newSelected[type], id];
      }
      return newSelected;
    });
  };

  const handleContextMenu = (e: React.MouseEvent, type: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      visible: true,
      type,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  // Close context menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      if (contextMenu.visible) {
        closeContextMenu();
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu.visible]);

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex justify-end items-center mb-6">
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
              <Calendar size={16} className="mr-2" />
              <span>Calendar View</span>
            </button>
            <button className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
              <Filter size={16} className="mr-2" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <Activity className="text-primary-600 dark:text-primary-400 mr-3" size={24} />
              <h2 className="text-xl font-semibold">Health Score</h2>
            </div>
            <div className="flex items-center justify-center my-4">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle 
                    className="text-gray-200 dark:text-gray-700" 
                    strokeWidth="10" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="40" 
                    cx="50" 
                    cy="50" 
                  />
                  <circle 
                    className="text-primary-600 dark:text-primary-400" 
                    strokeWidth="10" 
                    strokeDasharray={250.8} 
                    strokeDashoffset={250.8 * (1 - 0.85)} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="40" 
                    cx="50" 
                    cy="50" 
                  />
                </svg>
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">85%</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">Great job! Your health score is above average.</p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <HeartPulse className="text-primary-600 dark:text-primary-400 mr-3" size={24} />
              <h2 className="text-xl font-semibold">Vital Signs</h2>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Blood Pressure</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">120/80 mmHg</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Heart Rate</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">72 bpm</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '90%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Blood Sugar</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">145 mg/dL</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Cholesterol</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">185 mg/dL</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <BarChart2 className="text-primary-600 dark:text-primary-400 mr-3" size={24} />
              <h2 className="text-xl font-semibold">Quick Summary</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="p-1.5 bg-green-100 dark:bg-green-900 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">Good Health Indicators</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Blood pressure, heart rate, and cholesterol are within healthy ranges.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">Areas to Monitor</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Blood sugar is slightly elevated. Consider dietary adjustments.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-1.5 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">Upcoming Appointments</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Cardiology consult on 6/5/24 and nutritionist on 6/20/24.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Health Metrics Spreadsheet */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 mb-8 overflow-hidden">
          <div 
            className="bg-gray-50 dark:bg-gray-900 px-4 py-3 border-b border-gray-200 dark:border-gray-700 cursor-pointer flex items-center"
            onClick={() => toggleSection('metrics')}
          >
            {expandedSection === 'metrics' ? (
              <ChevronDown size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
            ) : (
              <ChevronRight size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
            )}
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Health Metrics</h2>
          </div>
          
          {expandedSection === 'metrics' && (
            <div>
              <div className="flex justify-between items-center px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <div className="flex space-x-2">
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Plus size={18} />
                  </button>
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Trash size={18} />
                  </button>
                </div>
                <div className="flex space-x-2">
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Download size={18} />
                  </button>
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Upload size={18} />
                  </button>
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FileSpreadsheet size={18} />
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full" onContextMenu={e => handleContextMenu(e, 'metrics')}>
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                      <th className="w-10 px-4 py-3 text-left">
                        <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600" />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Value</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {healthMetrics.map((metric) => (
                      <tr 
                        key={metric.id} 
                        className={`border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 ${
                          selectedRows.metrics.includes(metric.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                        }`}
                        onClick={() => toggleRowSelection('metrics', metric.id)}
                      >
                        <td className="px-4 py-3 text-sm">
                          <input 
                            type="checkbox" 
                            checked={selectedRows.metrics.includes(metric.id)}
                            readOnly
                            className="rounded border-gray-300 dark:border-gray-600" 
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{metric.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{metric.value}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{metric.date}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            metric.status === 'normal' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                              : metric.status === 'warning'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                          }`}>
                            {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Checkups Spreadsheet */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 mb-8 overflow-hidden">
          <div 
            className="bg-gray-50 dark:bg-gray-900 px-4 py-3 border-b border-gray-200 dark:border-gray-700 cursor-pointer flex items-center"
            onClick={() => toggleSection('checkups')}
          >
            {expandedSection === 'checkups' ? (
              <ChevronDown size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
            ) : (
              <ChevronRight size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
            )}
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Previous Checkups</h2>
          </div>
          
          {expandedSection === 'checkups' && (
            <div>
              <div className="flex justify-between items-center px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <div className="flex space-x-2">
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Plus size={18} />
                  </button>
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Trash size={18} />
                  </button>
                </div>
                <div className="flex space-x-2">
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Download size={18} />
                  </button>
                  <button className="p-1.5 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FileSpreadsheet size={18} />
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full" onContextMenu={e => handleContextMenu(e, 'checkups')}>
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                      <th className="w-10 px-4 py-3 text-left">
                        <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600" />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Type</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Duration</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Doctor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkups.map((checkup) => (
                      <tr 
                        key={checkup.id} 
                        className={`border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 ${
                          selectedRows.checkups.includes(checkup.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                        }`}
                        onClick={() => toggleRowSelection('checkups', checkup.id)}
                      >
                        <td className="px-4 py-3 text-sm">
                          <input 
                            type="checkbox" 
                            checked={selectedRows.checkups.includes(checkup.id)}
                            readOnly
                            className="rounded border-gray-300 dark:border-gray-600" 
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{checkup.type}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{checkup.date}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{checkup.duration}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            checkup.status === 'completed' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                          }`}>
                            {checkup.status.charAt(0).toUpperCase() + checkup.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{checkup.doctor || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        
        {/* Context Menu */}
        {contextMenu.visible && (
          <div 
            className="fixed bg-white dark:bg-gray-800 shadow-md rounded-md border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
            style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
            onClick={e => e.stopPropagation()}
          >
            <ul className="py-1">
              <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-300 flex items-center">
                <div className="w-5 h-5 mr-2 flex items-center justify-center">
                  <Plus size={16} />
                </div>
                <span>Add New {contextMenu.type === 'metrics' ? 'Metric' : 'Checkup'}</span>
              </li>
              <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-300 flex items-center">
                <div className="w-5 h-5 mr-2 flex items-center justify-center">
                  <Trash size={16} />
                </div>
                <span>Delete Selected</span>
              </li>
              <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-300 flex items-center">
                <div className="w-5 h-5 mr-2 flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </div>
                <span>Edit Selected</span>
              </li>
              <li className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-300 flex items-center">
                <div className="w-5 h-5 mr-2 flex items-center justify-center">
                  <Download size={16} />
                </div>
                <span>Export Data</span>
              </li>
            </ul>
          </div>
        )}
        
        <div className="mt-6 text-center">
          <button className="inline-flex items-center px-4 py-2 bg-primary-700 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
            <AlertCircle className="mr-2" size={18} />
            <span>Analyze Health Trends</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default HealthDashboard; 