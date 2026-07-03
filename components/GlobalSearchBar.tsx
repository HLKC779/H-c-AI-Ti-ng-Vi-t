
// components/GlobalSearchBar.tsx
import React, { useState } from 'react';

interface GlobalSearchBarProps {
  onSearchSubmit: (query: string) => void;
  isLoading: boolean;
}

const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({ onSearchSubmit, isLoading }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearchSubmit(searchTerm.trim());
      setSearchTerm(''); // Clear input after submission
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center space-x-2 md:space-x-4">
      <input
        type="text"
        placeholder="Tìm kiếm bất kỳ chủ đề AI nào..."
        className="flex-1 p-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-lg bg-white shadow-sm"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        disabled={isLoading}
        aria-label="Tìm kiếm chủ đề AI toàn cầu"
      />
      <button
        type="submit"
        className={`btn-primary px-4 py-3 md:px-6 shadow-sm ${
          isLoading ? 'opacity-70 cursor-not-allowed' : ''
        }`}
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-solid border-current border-r-transparent mr-2" role="status" aria-label="Đang tìm kiếm"></div>
            <span className="hidden md:inline">Tìm kiếm...</span>
          </div>
        ) : (
          <span className="hidden md:inline">Tìm kiếm</span>
        )}
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:hidden" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
        </svg>
      </button>
    </form>
  );
};

export default GlobalSearchBar;
