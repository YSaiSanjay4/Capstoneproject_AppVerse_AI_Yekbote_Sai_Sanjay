import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function AppDetails() {
  const { id } = useParams(); 
  const { user } = useContext(AuthContext);
  
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviews, setReviews] = useState([]);
  
  const [isDownloading, setIsDownloading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  const [similarApps, setSimilarApps] = useState("");
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [similarError, setSimilarError] = useState("");

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) 
    : null;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const appResponse = await api.get(`/apps/${id}`);
        setApp(appResponse.data);

        const reviewsResponse = await api.get(`/reviews/app/${id}`);
        setReviews(reviewsResponse.data);

        fetchSimilarApps(appResponse.data.name, appResponse.data.description);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Could not load application details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const fetchSimilarApps = async (name, description) => {
    setLoadingSimilar(true);
    setSimilarError("");
    try {
      const aiResponse = await api.post("/ai/similar-apps", {
        appName: name,
        appDescription: description
      });
      setSimilarApps(aiResponse.data.predictions);
    } catch (err) {
      console.error("Failed to fetch similar apps", err);
      setSimilarError("Unable to generate alternative app recommendations at this time.");
    } finally {
      setLoadingSimilar(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await api.post(`/apps/${id}/download`);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 4000);
    } catch (err) {
      console.error("Failed to trigger download", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewStatus("");

    try {
      await api.post(`/reviews/${id}`, {
        appId: id,
        userId: user.id, 
        rating: rating,
        comment: reviewText
      });

      setReviewStatus("Success! Your review has been submitted.");
      setReviewText(""); 
      setRating(5); 

      const updatedReviews = await api.get(`/reviews/app/${id}`);
      setReviews(updatedReviews.data);

    } catch (err) {
      console.error("Failed to submit review", err);
      setReviewStatus("Failed to submit review. Check your backend connection.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors duration-300">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Loading premium experience...</p>
        </div>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20 px-4 text-center transition-colors duration-300">
        <div className="max-w-md mx-auto bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Oops!</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">{error || "App not found."}</p>
          <Link to="/" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
            &larr; Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/50 pb-20 transition-colors duration-300">
      
      {/* --- PREMIUM HERO SECTION --- */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 pt-8 pb-14 shadow-sm relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[400px] h-[400px] bg-gradient-to-br from-indigo-100/40 to-purple-100/40 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/" className="inline-flex items-center text-sm font-bold text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors">
            &larr; Back to Marketplace
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-3 py-1 text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/50 rounded-full shadow-sm">
                  {app.category}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full border border-amber-100 dark:border-amber-800/50 shadow-sm">
                  {averageRating ? `${averageRating} ⭐` : "✨ New Release"}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight mb-4 transition-colors duration-300">
                {app.name}
              </h1>
              
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium transition-colors duration-300">
                <p>Developed by <span className="text-indigo-600 dark:text-indigo-400 font-bold">{app.developerName || "Unknown Studio"}</span></p>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                <p>Version <span className="text-slate-700 dark:text-slate-300 font-bold">v{app.version}</span></p>
              </div>
            </div>

            <div className="bg-slate-900 dark:bg-slate-950 rounded-[1.5rem] p-6 sm:p-8 shadow-2xl shadow-indigo-900/10 dark:shadow-indigo-900/5 text-center w-full md:w-[280px] shrink-0 border border-slate-800 dark:border-slate-800/80 transition-colors duration-300">
              <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">License Type</p>
              <p className="text-3xl sm:text-4xl font-black text-white mb-6">
                {app.priceAmount > 0 ? `$${app.priceAmount}` : 'Free'}
              </p>
              <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/25 flex justify-center items-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
              >
                {isDownloading ? (
                  <span className="animate-pulse text-sm">Processing...</span>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-8">
        
        {/* About App */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-800/60 transition-colors duration-300">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-3">
            <svg className="w-6 h-6 text-indigo-500 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            About this Application
          </h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base sm:text-lg whitespace-pre-wrap font-medium">
            {app.description}
          </p>
        </div>

        {/* AI Section */}
        <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900 p-6 sm:p-10 rounded-3xl shadow-sm border border-indigo-100/60 dark:border-indigo-800/30 relative overflow-hidden transition-colors duration-300">
          <div className="absolute top-0 right-0 p-8 opacity-20 dark:opacity-10 text-6xl pointer-events-none">✨</div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-indigo-950 dark:text-indigo-200 mb-6 flex items-center gap-3 relative z-10">
            <svg className="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            AI Alternative Insights
          </h2>
          
          {loadingSimilar && (
            <div className="flex items-center space-x-3 py-4 relative z-10">
              <div className="w-2.5 h-2.5 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce"></div>
              <div className="w-2.5 h-2.5 bg-purple-600 dark:bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              <div className="w-2.5 h-2.5 bg-pink-600 dark:bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
              <p className="text-indigo-800 dark:text-indigo-300 font-bold ml-2 text-sm">Analyzing market...</p>
            </div>
          )}

          {similarError && <p className="text-rose-500 dark:text-rose-400 font-medium py-2 relative z-10 text-sm">{similarError}</p>}

          {similarApps && !loadingSimilar && (
            <div className="text-indigo-950 dark:text-indigo-100 leading-relaxed whitespace-pre-wrap font-medium text-sm sm:text-base bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-5 sm:p-6 rounded-2xl border border-indigo-100/50 dark:border-indigo-800/30 relative z-10 shadow-sm transition-colors duration-300">
              {similarApps}
            </div>
          )}
        </div>

        {/* Reviews Section */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-800/60 transition-colors duration-300">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            Community Ratings
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              {reviews.length === 0 ? (
                <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 transition-colors duration-300">
                  <span className="text-3xl block mb-3 opacity-80">💬</span>
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">No reviews yet. Share your thoughts!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {reviews.map((rev, index) => (
                    <div key={index} className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-indigo-100 dark:hover:border-indigo-500/30 transition-colors">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">User #{rev.userId}</span>
                        <span className="text-amber-500 font-black bg-white dark:bg-slate-900 px-3 py-1 rounded-full shadow-sm text-xs">
                          {rev.rating} ⭐
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium text-sm">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-100 dark:border-slate-800/50 transition-colors duration-300">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-5">Write a Review</h3>
                
                {reviewStatus && (
                  <div className={`p-3 rounded-xl text-sm font-bold mb-5 ${reviewStatus.includes("Success") ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400'}`}>
                    {reviewStatus}
                  </div>
                )}

                {user ? (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Rating</label>
                      <select 
                        value={rating} 
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="w-full px-4 py-2.5 sm:py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 dark:bg-slate-900 dark:text-white outline-none font-medium shadow-sm transition-all text-sm"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                        <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                        <option value={3}>⭐⭐⭐ (3 Stars)</option>
                        <option value={2}>⭐⭐ (2 Stars)</option>
                        <option value={1}>⭐ (1 Star)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Your Thoughts</label>
                      <textarea
                        required
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 dark:bg-slate-900 dark:text-white outline-none resize-none font-medium shadow-sm transition-all text-sm"
                        placeholder="What did you think?"
                      ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      className="w-full bg-slate-900 dark:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all duration-300 shadow-lg hover:shadow-indigo-500/30 dark:shadow-indigo-900/50 text-sm"
                    >
                      Publish Review
                    </button>
                  </form>
                ) : (
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400 font-medium text-sm transition-colors duration-300">
                    <p>You must be logged in to leave a review.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center transform scale-100 transition-transform duration-300 border dark:border-slate-800">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
              <span className="text-3xl">🎉</span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">Success!</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-6 text-sm">
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{app.name}</span> has been securely downloaded.
            </p>
            <button
              onClick={() => setShowPopup(false)}
              className="bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-200 px-6 py-3 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-slate-700 w-full transition-all shadow-md text-sm"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
      
    </div>
  );
}