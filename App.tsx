import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
    SearchIcon, 
    SparklesIcon, 
    GlobeIcon, 
    LinkIcon, 
    ArrowRightIcon,
    TrendingUpIcon,
    CurrencyDollarIcon,
    CodeBracketIcon,
    MapPinIcon,
    BeakerIcon,
    FilmIcon,
    HeartIcon,
    NewspaperIcon
} from './components/Icons';
import { searchWithGemini } from './services/geminiService';
import { SearchResult, AppStatus } from './types';

type SuggestionCategory = 'trending' | 'finance' | 'science' | 'location' | 'code' | 'news' | 'health' | 'entertainment';

interface SuggestionItem {
    label: string;
    category: SuggestionCategory;
    snippet?: string;
}

const POPULAR_SEARCHES: SuggestionItem[] = [
  { label: "Latest renewable energy breakthroughs", category: 'science', snippet: 'Science & Tech' },
  { label: "Stock market trends today", category: 'finance', snippet: 'Market Data' },
  { label: "Upcoming space missions 2025", category: 'science', snippet: 'Space Exploration' },
  { label: "Results of the last F1 race", category: 'trending', snippet: 'Sports' },
  { label: "Top rated Italian restaurants nearby", category: 'location', snippet: 'Local Places' },
  { label: "How to learn React quickly", category: 'code', snippet: 'Development' },
  { label: "Climate change updates 2024", category: 'news', snippet: 'Global News' },
  { label: "Best budget smartphones", category: 'trending', snippet: 'Consumer Tech' },
  { label: "Healthy meal prep ideas", category: 'health', snippet: 'Lifestyle' },
  { label: "Current gold price", category: 'finance', snippet: 'Commodities' },
  { label: "JavaScript interview questions", category: 'code', snippet: 'Programming' },
  { label: "Yoga for back pain", category: 'health', snippet: 'Wellness' },
  { label: "Latest Marvel movie news", category: 'entertainment', snippet: 'Movies' }
];

const SUGGESTIONS = POPULAR_SEARCHES.slice(0, 4);

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Autocomplete state
  const [filteredSuggestions, setFilteredSuggestions] = useState<SuggestionItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    // Update UI state
    setQuery(searchQuery);
    setShowDropdown(false);
    setStatus(AppStatus.LOADING);
    setError(null);
    setResult(null);

    try {
      const data = await searchWithGemini(searchQuery);
      setResult(data);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      setError("Failed to fetch search results. Please try again.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleSuggestionClick = (suggestion: SuggestionItem) => {
    performSearch(suggestion.label);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (val.trim()) {
      const matches = POPULAR_SEARCHES.filter(item => 
        item.label.toLowerCase().includes(val.toLowerCase()) && 
        item.label.toLowerCase() !== val.toLowerCase()
      );
      setFilteredSuggestions(matches);
      setShowDropdown(matches.length > 0);
    } else {
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    if (status === AppStatus.SUCCESS && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [status]);

  const getCategoryIcon = (category: SuggestionCategory) => {
    switch (category) {
        case 'finance': return <CurrencyDollarIcon className="w-5 h-5 text-emerald-500" />;
        case 'code': return <CodeBracketIcon className="w-5 h-5 text-purple-500" />;
        case 'location': return <MapPinIcon className="w-5 h-5 text-red-500" />;
        case 'science': return <BeakerIcon className="w-5 h-5 text-indigo-500" />;
        case 'entertainment': return <FilmIcon className="w-5 h-5 text-pink-500" />;
        case 'health': return <HeartIcon className="w-5 h-5 text-rose-500" />;
        case 'news': return <NewspaperIcon className="w-5 h-5 text-blue-500" />;
        case 'trending': 
        default: return <TrendingUpIcon className="w-5 h-5 text-amber-500" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 text-slate-900">
      
      {/* Header */}
      <header className="w-full max-w-5xl mx-auto p-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <SparklesIcon className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
            Gemini Search
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-3xl flex-1 px-4 pb-20 flex flex-col">
        
        {/* Search Hero */}
        <div className={`transition-all duration-500 ease-in-out flex flex-col justify-center ${status === AppStatus.IDLE ? 'min-h-[60vh]' : 'py-8'}`}>
          <div className="text-center mb-8 transition-opacity duration-300">
            {status === AppStatus.IDLE && (
              <>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-slate-800">
                  Ask anything. <br/>
                  <span className="text-blue-600">Get real-time answers.</span>
                </h2>
                <p className="text-slate-500 text-lg max-w-xl mx-auto">
                  Powered by Gemini 2.5 Flash with live Google Search Grounding to scrape and synthesize the web.
                </p>
              </>
            )}
          </div>

          <div ref={searchContainerRef} className="relative w-full max-w-2xl mx-auto z-10">
            <form onSubmit={handleSearchSubmit} className="relative z-20">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-white rounded-2xl shadow-xl flex items-center p-2 border border-slate-100">
                  <div className="pl-4 text-slate-400">
                    <SearchIcon className="w-6 h-6" />
                  </div>
                  <input 
                    type="text" 
                    value={query}
                    onChange={handleInputChange}
                    onFocus={() => {
                        if(query.trim() && filteredSuggestions.length > 0) setShowDropdown(true);
                    }}
                    placeholder="Who won the Super Bowl recently? Stock price of AAPL?..." 
                    className="w-full bg-transparent border-none focus:ring-0 focus:outline-none text-lg p-4 text-slate-800 placeholder-slate-400"
                    disabled={status === AppStatus.LOADING}
                    autoComplete="off"
                    aria-expanded={showDropdown}
                    aria-haspopup="listbox"
                  />
                  <button 
                    type="submit"
                    disabled={!query.trim() || status === AppStatus.LOADING}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                      {status === AppStatus.LOADING ? (
                           <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                          <ArrowRightIcon className="w-5 h-5" />
                      )}
                  </button>
                </div>
              </div>
            </form>

            {/* Autocomplete Dropdown */}
            {showDropdown && filteredSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-fade-in z-10" role="listbox">
                    {filteredSuggestions.map((suggestion) => (
                        <button
                            key={suggestion.label}
                            type="button"
                            role="option"
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3 text-slate-700 transition-colors border-b border-slate-50 last:border-none group cursor-pointer"
                        >
                            <div className="flex-shrink-0 bg-slate-100 p-2 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">
                                {getCategoryIcon(suggestion.category)}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium truncate">{suggestion.label}</span>
                                {suggestion.snippet && (
                                    <span className="text-xs text-slate-400 font-normal uppercase tracking-wide">
                                        {suggestion.snippet}
                                    </span>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            )}
          </div>

           {/* Suggestions (only show when IDLE) */}
           {status === AppStatus.IDLE && (
            <div className="mt-8 flex flex-wrap justify-center gap-3 animate-fade-in">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => performSearch(s.label)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600 hover:shadow-sm transition-all flex items-center gap-2"
                >
                  {/* Small icon version for pills */}
                   {s.category === 'trending' ? <TrendingUpIcon className="w-3.5 h-3.5" /> : null}
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {status === AppStatus.LOADING && (
          <div className="w-full max-w-2xl mx-auto animate-pulse mt-8 space-y-6">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
            <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="h-24 bg-slate-200 rounded-xl"></div>
                <div className="h-24 bg-slate-200 rounded-xl"></div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {status === AppStatus.ERROR && (
          <div className="w-full max-w-2xl mx-auto mt-8 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl flex items-start gap-3">
             <div className="mt-0.5">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                 <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" />
                </svg>
             </div>
             <p>{error}</p>
          </div>
        )}

        {/* Results */}
        {status === AppStatus.SUCCESS && result && (
          <div ref={resultRef} className="w-full max-w-2xl mx-auto mt-4 animate-fade-in pb-20">
            
            {/* AI Answer */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center gap-2">
                    <SparklesIcon className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Overview</span>
                </div>
                <div className="p-6 md:p-8">
                     <div className="markdown-content">
                        <ReactMarkdown>
                            {result.text}
                        </ReactMarkdown>
                     </div>
                </div>
            </div>

            {/* Sources / Grounding Data */}
            <div className="mt-8">
                <div className="flex items-center gap-2 mb-4 px-2">
                    <GlobeIcon className="w-5 h-5 text-slate-400" />
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Sources &amp; Grounding Data</h3>
                </div>
                
                {result.sources.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.sources.map((source, index) => (
                            <a 
                                key={`${source.uri}-${index}`}
                                href={source.uri}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="group bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col gap-2 relative overflow-hidden"
                            >
                                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <h4 className="font-medium text-slate-900 line-clamp-2 text-sm group-hover:text-blue-700 transition-colors">
                                    {source.title}
                                </h4>
                                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-auto">
                                    <LinkIcon className="w-3 h-3" />
                                    <span className="truncate">{new URL(source.uri).hostname}</span>
                                </div>
                            </a>
                        ))}
                    </div>
                ) : (
                    <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                        No specific web sources were cited for this query.
                    </div>
                )}
            </div>

          </div>
        )}
      </main>

        <footer className="w-full text-center p-6 text-slate-400 text-sm">
            Powered by Google Gemini API &bull; Search Grounding
        </footer>
    </div>
  );
};

export default App;