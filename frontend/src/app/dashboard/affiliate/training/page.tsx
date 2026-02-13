'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, PlayCircle, FileText, CheckCircle, Clock, Award, Book } from 'lucide-react';

export default function TrainingPage() {
  const router = useRouter();
  const [modules, setModules] = useState<any[]>([]);
  const [selectedModule, setSelectedModule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completionRate, setCompletionRate] = useState(0);

  useEffect(() => {
    loadTrainingData();
  }, []);

  const loadTrainingData = async () => {
    setLoading(true);
    // Mock data for demo
    const mockModules = [
      {
        id: 1,
        title: 'Introduction to Solar Energy',
        description: 'Learn the basics of solar energy and how solar panels work',
        duration: '15 min',
        type: 'video',
        is_completed: true,
        content_url: 'https://example.com/video1'
      },
      {
        id: 2,
        title: 'Understanding Customer Needs',
        description: 'How to identify and qualify potential solar customers',
        duration: '20 min',
        type: 'video',
        is_completed: true,
        content_url: 'https://example.com/video2'
      },
      {
        id: 3,
        title: 'Solar System Components',
        description: 'Detailed guide on panels, inverters, and batteries',
        duration: '25 min',
        type: 'pdf',
        is_completed: false,
        content_url: 'https://example.com/pdf1'
      },
      {
        id: 4,
        title: 'Site Visit Best Practices',
        description: 'What to look for during customer site visits',
        duration: '18 min',
        type: 'video',
        is_completed: false,
        content_url: 'https://example.com/video3'
      },
      {
        id: 5,
        title: 'Commission Structure',
        description: 'Understanding how you earn and get paid',
        duration: '10 min',
        type: 'pdf',
        is_completed: false,
        content_url: 'https://example.com/pdf2'
      },
      {
        id: 6,
        title: 'Customer Objection Handling',
        description: 'How to address common customer concerns',
        duration: '22 min',
        type: 'video',
        is_completed: false,
        content_url: 'https://example.com/video4'
      }
    ];
    setModules(mockModules);
    setCompletionRate(33);
    setLoading(false);
  };

  const handleModuleClick = (module: any) => {
    setSelectedModule(module);
  };

  const handleMarkComplete = (moduleId: number) => {
    setModules(prev => prev.map(m => 
      m.id === moduleId ? { ...m, is_completed: true } : m
    ));
    const completed = modules.filter((m: any) => m.is_completed || m.id === moduleId).length;
    setCompletionRate(Math.round((completed / modules.length) * 100));
    setSelectedModule(null);
  };

  const getModuleIcon = (type: string) => {
    return type === 'video' ? <PlayCircle className="w-6 h-6" /> : <FileText className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-navy font-semibold">Loading training modules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-navy hover:text-orange transition mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-navy">Training Center</h1>
          <p className="text-gray-600 mt-2">Complete training modules to become a successful affiliate</p>
        </div>

        {/* Progress Card */}
        <div className="bg-gradient-to-r from-orange to-orange/80 text-white rounded-xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Your Progress</h2>
              <p className="text-lg opacity-90">
                {modules.filter(m => m.is_completed).length} of {modules.length} modules completed
              </p>
            </div>
            <div className="relative w-24 h-24">
              <Award className="w-24 h-24 opacity-30 absolute" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold">{completionRate}%</span>
              </div>
            </div>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3">
            <div 
              className="bg-white rounded-full h-3 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => (
            <div
              key={module.id}
              onClick={() => handleModuleClick(module)}
              className={`bg-white rounded-xl shadow-lg p-6 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 ${
                module.is_completed ? 'border-2 border-green-500' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  module.type === 'video' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {getModuleIcon(module.type)}
                </div>
                {module.is_completed && (
                  <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full flex items-center gap-1 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    Completed
                  </div>
                )}
              </div>

              <h3 className="text-lg font-bold text-navy mb-2">{module.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{module.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  {module.duration}
                </div>
                <div className={`text-sm font-semibold ${
                  module.type === 'video' ? 'text-red-600' : 'text-blue-600'
                }`}>
                  {module.type === 'video' ? 'Video' : 'PDF'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Module Detail Modal */}
        {selectedModule && (
          <div 
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedModule(null)}
          >
            <div 
              className="bg-white rounded-xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    selectedModule.type === 'video' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {getModuleIcon(selectedModule.type)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-navy">{selectedModule.title}</h2>
                    <p className="text-gray-500 flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4" />
                      {selectedModule.duration}
                    </p>
                  </div>
                </div>
                {selectedModule.is_completed && (
                  <div className="bg-green-100 text-green-600 px-4 py-2 rounded-full flex items-center gap-2 font-semibold">
                    <CheckCircle className="w-5 h-5" />
                    Completed
                  </div>
                )}
              </div>

              <div className="mb-6">
                <p className="text-gray-700">{selectedModule.description}</p>
              </div>

              <div className="bg-gray-100 rounded-lg p-8 mb-6 text-center">
                {selectedModule.type === 'video' ? (
                  <div>
                    <PlayCircle className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Video player will appear here</p>
                    <p className="text-sm text-gray-500 mt-2">Duration: {selectedModule.duration}</p>
                  </div>
                ) : (
                  <div>
                    <FileText className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">PDF viewer will appear here</p>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setSelectedModule(null)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                >
                  Close
                </button>
                {!selectedModule.is_completed && (
                  <button
                    onClick={() => handleMarkComplete(selectedModule.id)}
                    className="flex-1 bg-orange text-white py-3 rounded-lg font-semibold hover:bg-orange/90 transition"
                  >
                    Mark as Complete
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}