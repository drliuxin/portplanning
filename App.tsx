import React, { useState, useMemo } from 'react';
import { US_PORTS } from './constants';
import type { Port, FullRedirectionPlan } from './types';
import { generateRedirectionPlan } from './services/geminiService';
import PortMap from './components/PortMap';
import PlanDisplay from './components/PlanDisplay';
import Header from './components/Header';
import PortList from './components/PortList';

// Ensure API_KEY is handled gracefully if not set
if (!process.env.API_KEY) {
  // In a real app, you might show a user-friendly error message.
  // For this context, we'll alert and prevent the app from crashing.
  alert("API_KEY is not configured. The application will not be able to generate plans.");
}

const App: React.FC = () => {
  const [ports, setPorts] = useState<Port[]>(US_PORTS);
  const [plan, setPlan] = useState<FullRedirectionPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const shutdownPorts = useMemo(() => ports.filter(p => p.status === 'shutdown'), [ports]);

  const handleSelectPort = (portId: number) => {
    setPorts(prevPorts =>
      prevPorts.map(p =>
        p.id === portId
          ? { ...p, status: p.status === 'shutdown' ? 'active' : 'shutdown' }
          : p
      )
    );
    // Reset plan when port selection changes
    setPlan(null);
    setError(null);
  };

  const handleGeneratePlan = async () => {
    if (shutdownPorts.length === 0) {
      setError('Please select at least one port to shut down before generating a plan.');
      return;
    }
    
    if (!process.env.API_KEY) {
      setError('API Key is not configured. Cannot generate plan.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPlan(null);

    const activePorts = ports.filter(p => p.status === 'active');

    try {
      const generatedPlan = await generateRedirectionPlan(shutdownPorts, activePorts);
      setPlan(generatedPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">US Ports Overview</h2>
              <PortMap ports={ports} onSelectPort={handleSelectPort} plan={plan?.plan ?? null} />
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Port Details & Controls</h2>
               
               <PortList ports={ports} onSelectPort={handleSelectPort} />

                 <div className="mt-6 flex justify-center">
                    <button
                        onClick={handleGeneratePlan}
                        disabled={shutdownPorts.length === 0 || isLoading}
                        className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                    >
                        {isLoading ? 'Generating Plan...' : 'Generate Redirection Plan'}
                    </button>
                </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <PlanDisplay
              plan={plan}
              isLoading={isLoading}
              error={error}
              shutdownPorts={shutdownPorts}
            />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;