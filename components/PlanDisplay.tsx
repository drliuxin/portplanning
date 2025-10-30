
import React from 'react';
import type { Port, FullRedirectionPlan } from '../types';

interface PlanDisplayProps {
  plan: FullRedirectionPlan | null;
  isLoading: boolean;
  error: string | null;
  shutdownPorts: Port[];
}

const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan, isLoading, error, shutdownPorts }) => {
  const totalRedirected = plan?.plan.reduce((sum, item) => sum + item.redirectedCapacity, 0) ?? 0;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded-md w-3/4"></div>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 bg-gray-200 dark:bg-gray-700 rounded-lg space-y-3">
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/3"></div>
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-full"></div>
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-200 rounded-lg">
          <h3 className="font-bold">Error</h3>
          <p>{error}</p>
        </div>
      );
    }

    if (plan && shutdownPorts.length > 0) {
      const totalShutdownCapacity = shutdownPorts.reduce((sum, p) => sum + p.capacityTEU, 0);
      const shutdownPortNames = shutdownPorts.map(p => p.name).join(', ');

      return (
        <>
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">
            Redirection Plan for {shutdownPortNames}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Total capacity to redirect: {totalShutdownCapacity.toLocaleString()} TEUs
          </p>
          
          <div className="mb-6">
            <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-2">Strategy Summary</h4>
            <blockquote className="p-4 bg-blue-50 dark:bg-blue-900/50 border-l-4 border-blue-500 text-gray-700 dark:text-gray-300 italic rounded-r-lg">
              {plan.summary}
            </blockquote>
          </div>

          <div className="space-y-4">
            {plan.plan.map((item, index) => (
              <div key={index} className="p-4 bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-blue-600 dark:text-blue-400">{item.portName}</h4>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{item.redirectedCapacity.toLocaleString()} TEUs</p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 italic">"{item.reasoning}"</p>
              </div>
            ))}
          </div>
          <div className="mt-6 p-3 bg-blue-50 dark:bg-blue-900/50 rounded-lg text-center">
             <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                Total Redirected: {totalRedirected.toLocaleString()} TEUs
             </p>
          </div>
        </>
      );
    }

    return (
      <div className="text-center py-10">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Awaiting Plan</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Select one or more ports to shut down and click "Generate Redirection Plan" to see AI-powered suggestions here.
        </p>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-8">
      {renderContent()}
    </div>
  );
};

export default PlanDisplay;