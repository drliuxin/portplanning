
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM18.5 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18.75h.01M18.5 16.5h-13M12.75 3.75h-1.5a2.25 2.25 0 00-2.25 2.25v6.75h6v-6.75a2.25 2.25 0 00-2.25-2.25z" transform="translate(0, 1)"/>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.75 10.5v5.25a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25v-5.25" />
        </svg>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white ml-3">US Port Capacity Planner</h1>
      </div>
    </header>
  );
};

export default Header;
