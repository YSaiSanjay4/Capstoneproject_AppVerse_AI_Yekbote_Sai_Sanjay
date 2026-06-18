import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function AppListing() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        if (searchQuery.trim() !== "") {
          const response = await api.get(`/apps/search?keyword=${searchQuery}`);
          setApps(response.data);
        } else {
          const response = await api.get("/apps");
          setApps(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch apps:", err);
        setError("Could not load applications from the server.");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const filteredApps = filter === "All" 
    ? apps 
    : apps.filter(app => app.category === filter);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/50 transition-colors duration-300">
      
      {/* --- HERO & SEARCH SECTION --- */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 pt-16 pb-12 mb-10 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 mb-6 tracking-tight">
            The AppVerse Marketplace
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 font-medium">
            Discover next-generation tools built to revolutionize productivity, analytics, and security.
          </p>

          {/* Floating Search Bar */}
          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <svg className="h-6 w-6 text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="w-full pl-16 pr-14 py-4 text-lg bg-slate-50 dark:bg-slate-800 border-none rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all duration-300"
              placeholder="Search for apps, games, or tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="absolute right-6 top-4 text-slate-400 dark:text-slate-500">
              {loading && (
                <span className="animate-spin inline-block w-6 h-6 border-2 border-t-transparent border-indigo-600 dark:border-indigo-400 rounded-full"></span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* --- CATEGORY PILLS --- */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {["All", "Productivity", "Analytics", "Security", "Games"].map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
                filter === category 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 scale-105" 
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-700 dark:hover:text-indigo-300 border border-slate-200/80 dark:border-slate-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* --- STATE MESSAGES --- */}
        {loading && <div className="text-center text-slate-400 dark:text-slate-500 font-medium py-12 animate-pulse">Searching the marketplace...</div>}
        {error && <div className="text-center text-rose-500 dark:text-rose-400 font-medium py-6 px-4 bg-rose-50 dark:bg-rose-900/20 rounded-2xl max-w-md mx-auto">{error}</div>}

        {!loading && !error && filteredApps.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-2xl mx-auto transition-colors duration-300">
            <div className="text-5xl mb-4 opacity-80">🔍</div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No apps found</h3>
            <p className="text-slate-500 dark:text-slate-400">
              {searchQuery ? `We couldn't find anything matching "${searchQuery}".` : "No applications match your current criteria."}
            </p>
          </div>
        )}

        {/* --- PREMIUM APP GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredApps.map((app) => (
            <div key={app.id} className="group relative bg-white dark:bg-slate-900 rounded-3xl p-7 shadow-sm hover:shadow-2xl dark:hover:shadow-indigo-900/10 hover:-translate-y-2 transition-all duration-400 border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col h-full">
              
              {/* Colorful top border on hover */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 dark:from-indigo-400 dark:to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">{app.name}</h3>
                  <span className="inline-block mt-3 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 rounded-full border border-indigo-100 dark:border-indigo-800/50">
                    {app.category}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-full border border-amber-100 dark:border-amber-800/50">
                  {app.rating ? `${app.rating.toFixed(1)} ⭐` : "✨ New"}
                </span>
              </div>
              
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-8 flex-grow line-clamp-3">
                {app.description}
              </p>
              
              <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-800 mt-auto transition-colors duration-300">
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Price</span>
                  <span className="text-lg font-black text-slate-800 dark:text-slate-200">
                    {app.priceAmount > 0 ? `$${app.priceAmount}` : 'Free'}
                  </span>
                </div>
                
                <Link 
                  to={`/apps/${app.id}`} 
                  className="px-6 py-2.5 text-sm font-bold text-white bg-slate-900 dark:bg-indigo-600 rounded-full hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/50 transition-all duration-300"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}