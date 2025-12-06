import React, { useState } from 'react';
import { ShieldAlert, Users, Activity, Search, AlertTriangle, BarChart3, CheckCircle, ExternalLink } from 'lucide-react';

export default function App() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = async () => {
    if(!query) return;
    setLoading(true);
    setError(null);
    setData(null);

    try {
      // Using native fetch instead of axios to reduce dependencies
      const res = await fetch(`http://127.0.0.1:8000/analyze?query=${query}`, {
        method: "POST"
      });
      
      const result = await res.json();
      
      if(result.error) {
        throw new Error(result.error);
      }
      
      setData(result);
    } catch (e) {
      console.error("Fetch Error:", e);
      setError("Could not connect to Backend. Is Python running on port 8000?");
    }
    setLoading(false);
  };

  // Safe Data Accessors
  const verdict = data?.verdict || "Unknown";
  const riskScore = data?.risk_score || 0;
  const stance = data?.community_stance || "NEUTRAL ⚪";
  const resultText = data?.result || "Analyzing...";
  const isBullish = stance.includes("BULLISH");

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans p-4 md:p-8 selection:bg-blue-500/30">
      
      {/* Header */}
      <div className="max-w-6xl mx-auto flex items-center gap-3 mb-8 border-b border-slate-800 pb-6">
        <div className="p-2 bg-blue-500/10 rounded-lg">
            <Activity className="text-blue-500 h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">TrendAI <span className="text-slate-500 text-lg font-light">Veritas</span></h1>
      </div>

      {/* Search Input */}
      <div className="max-w-3xl mx-auto mb-12 relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="text-slate-500 w-5 h-5" />
        </div>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && analyze()}
          placeholder="Analyze narrative (e.g. 'Bitcoin', 'Nvidia', 'PEPE')..." 
          className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl py-4 pl-12 pr-14 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all shadow-xl placeholder:text-slate-600"
        />
        <button 
            onClick={analyze} 
            disabled={loading} 
            className="absolute right-3 top-3 bottom-3 bg-blue-600 px-4 rounded-xl hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Activity className="animate-spin w-5 h-5" /> : "Scan"}
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/50 text-red-200 rounded-xl text-center flex items-center justify-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* RESULTS DASHBOARD */}
      {data && (
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
          
          {/* 1. Main Verdict Card */}
          <div className="col-span-1 md:col-span-3 bg-gradient-to-r from-slate-900 to-slate-900/50 border border-slate-700 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <ShieldAlert size={200} />
            </div>
            
            <div className="z-10">
              <p className="text-blue-400 uppercase tracking-widest text-xs font-bold mb-3 flex items-center gap-2">
                <CheckCircle size={14} /> Analysis Complete
              </p>
              <h1 className={`text-4xl md:text-6xl font-black tracking-tight mb-2 ${riskScore > 65 ? 'text-red-500' : riskScore > 35 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                {verdict}
              </h1>
              <p className="text-slate-400 text-lg flex items-center gap-2">
                {resultText}
              </p>
            </div>

            <div className="mt-8 md:mt-0 flex items-center gap-8 z-10">
              <div className="text-right hidden md:block">
                <p className="text-xs text-slate-500 uppercase font-semibold">Risk Score</p>
                <p className={`text-5xl font-bold ${riskScore > 65 ? 'text-red-500' : riskScore > 35 ? 'text-yellow-400' : 'text-emerald-400'}`}>{riskScore}</p>
              </div>
              
              {/* CSS Circular Progress */}
              <div className="relative w-24 h-24 flex items-center justify-center bg-slate-950 rounded-full border-4 border-slate-800">
                 <div className={`absolute inset-0 rounded-full border-4 ${riskScore > 65 ? 'border-red-500' : 'border-emerald-500'} opacity-20`}></div>
                 {riskScore > 65 ? <AlertTriangle size={40} className="text-red-500" /> : <ShieldAlert size={40} className="text-emerald-500" />}
              </div>
            </div>
          </div>

          {/* 2. NARRATIVE HEATMAP (Pure CSS) */}
          <div className="col-span-1 md:col-span-2 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-200">
                <BarChart3 className="text-blue-400" size={20}/> Narrative Heatmap
                </h3>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">Last 100 Posts</span>
            </div>
            
            {/* The Barcode Visualizer */}
            <div className="flex items-end justify-between h-48 gap-[2px] w-full bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
              {data.posts && data.posts.length > 0 ? (
                data.posts.map((post, i) => {
                  const height = Math.max(15, Math.abs(post.sentiment || 0) * 100); 
                  const isPos = (post.sentiment || 0) >= 0;
                  return (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-sm transition-all duration-300 hover:scale-y-110 hover:brightness-125 ${isPos ? 'bg-emerald-500/60' : 'bg-red-500/60'}`}
                      style={{ height: `${height}%` }}
                      title={`${post.title}`}
                    ></div>
                  )
                }).reverse() 
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">No narrative data available</div>
              )}
            </div>
            
            <div className="flex justify-between text-xs text-slate-600 mt-3 font-mono">
              <span>Oldest ◄</span>
              <span>► Newest</span>
            </div>
          </div>

          {/* 3. Community Stance */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center shadow-xl backdrop-blur-sm relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/50 pointer-events-none" />
            <h3 className="text-sm font-semibold mb-6 flex items-center gap-2 self-start text-slate-400 uppercase tracking-wider z-10">
              <Users className="text-purple-400" size={16}/> Market Mood
            </h3>
            
            <div className="z-10 text-center">
                <span className="text-7xl mb-4 block drop-shadow-2xl filter">
                {isBullish ? "🚀" : stance.includes("BEAR") ? "📉" : "⚖️"}
                </span>
                <span className={`text-xl font-bold px-4 py-1 rounded-full border ${isBullish ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-red-400 border-red-500/30 bg-red-500/10"}`}>
                {stance}
                </span>
            </div>
          </div>

          {/* 4. Live Data Feed */}
          <div className="col-span-1 md:col-span-3">
            <h3 className="text-sm font-semibold mb-4 text-slate-400 uppercase tracking-wider ml-1">Live Intelligence Feed</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.posts && data.posts.slice(0, 6).map((post, i) => (
                <a 
                    key={i} 
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:border-blue-500/30 hover:bg-slate-800 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-mono text-slate-500 group-hover:text-blue-400 transition-colors">@{post.author || "anon"}</span>
                        <ExternalLink size={12} className="text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-sm text-slate-300 font-medium line-clamp-2 mb-3 leading-relaxed">{post.title || "No Title"}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-auto">
                    <div className={`w-2 h-2 rounded-full ${(post.sentiment || 0) > 0 ? 'bg-emerald-500' : (post.sentiment || 0) < 0 ? 'bg-red-500' : 'bg-slate-500'}`}></div>
                    <span className={`text-xs ${(post.sentiment || 0) > 0 ? 'text-emerald-500' : (post.sentiment || 0) < 0 ? 'text-red-500' : 'text-slate-500'}`}>
                        {(post.sentiment || 0).toFixed(2)} Score
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}