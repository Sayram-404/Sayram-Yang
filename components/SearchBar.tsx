import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
  placeholder: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isSearching, placeholder }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[85%] sm:w-[60%] max-w-lg z-10">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full transition-opacity opacity-0 group-hover:opacity-100"></div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-black/60 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 pl-12 pr-4 py-3 rounded-full focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-xl"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          {isSearching ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <Search size={20} />
          )}
        </div>
      </form>
    </div>
  );
};

export default SearchBar;