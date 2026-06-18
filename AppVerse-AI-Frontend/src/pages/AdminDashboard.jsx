import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  
  // Real data from Spring Boot
  const [usersList, setUsersList] = useState([]);
  const [appsList, setAppsList] = useState([]);
  const [reviewsList, setReviewsList] = useState([]); // NEW: State to hold all reviews
  const [activeTab, setActiveTab] = useState("users"); // 'users', 'apps', or 'reviews'
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // States for AI Review Analysis (Moved inside the component!)
  const [analyzingReviewId, setAnalyzingReviewId] = useState(null);
  const [reviewAnalysisResult, setReviewAnalysisResult] = useState({});

  // Fetch all real data when dashboard loads
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const usersResponse = await api.get("/users");
        setUsersList(usersResponse.data);

        const appsResponse = await api.get("/apps");
        setAppsList(appsResponse.data);

        // Fetch all reviews for moderation
        try {
          const reviewsResponse = await api.get("/reviews");
          setReviewsList(reviewsResponse.data);
        } catch (reviewErr) {
          console.warn("Could not load all reviews yet. Ensure your backend has a GET /api/reviews endpoint.", reviewErr);
        }

      } catch (err) {
        console.error("Admin fetch error:", err);
        setError("Failed to load admin data. Ensure you have Admin privileges.");
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchAdminData();
  }, [user]);

  // --- AI MODERATION ACTION ---
  const handleAnalyzeReview = async (reviewId, commentText) => {
    setAnalyzingReviewId(reviewId);
    try {
      // Hit the endpoint we created in AiController.java
      const response = await api.post("/ai/analyze-review", { reviewText: commentText });
      
      // Save the result for this specific review ID
      setReviewAnalysisResult(prev => ({
        ...prev,
        [reviewId]: response.data.analysis
      }));
    } catch (err) {
      console.error("AI Analysis failed", err);
      alert("Failed to connect to the AI engine for sentiment analysis.");
    } finally {
      setAnalyzingReviewId(null);
    }
  };

  // --- REAL BACKEND ACTIONS ---
  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`CRITICAL: Permanently delete user '${userName}'?`)) return;
    try {
      await api.delete(`/users/${userId}`);
      setUsersList(usersList.filter(u => u.id !== userId)); 
      alert("User deleted successfully.");
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const handleDeleteApp = async (appId, appName) => {
    if (!window.confirm(`WARNING: Remove '${appName}' from the marketplace?`)) return;
    try {
      await api.delete(`/apps/${appId}`);
      setAppsList(appsList.filter(a => a.id !== appId)); 
      alert("Application removed successfully.");
    } catch (err) {
      alert("Failed to delete application.");
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 font-medium">Authenticating Admin Credentials...</div>;
  if (error) return <div className="text-center py-20 text-red-500 font-bold">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 border-b pb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Administrator Console</h1>
          <p className="text-gray-500 mt-2">Manage marketplace applications, users, and platform health.</p>
        </div>
      </div>

      {/* --- LIVE METRICS CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Registered Users</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{usersList.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Live Marketplace Apps</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{appsList.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-yellow-500">
          <h3 className="text-gray-500 text-sm font-medium">Total User Reviews</h3>
          <p className="text-2xl font-bold text-gray-900 mt-1">{reviewsList.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-purple-500">
          <h3 className="text-gray-500 text-sm font-medium">System Status</h3>
          <p className="text-2xl font-bold text-green-600 mt-1">Online & Secure</p>
        </div>
      </div>

      {/* --- TAB NAVIGATION --- */}
      <div className="flex space-x-6 border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-4 px-2 font-bold text-sm transition ${activeTab === "users" ? "border-b-4 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
        >
          Manage All Users
        </button>
        <button
          onClick={() => setActiveTab("apps")}
          className={`pb-4 px-2 font-bold text-sm transition ${activeTab === "apps" ? "border-b-4 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
        >
          Manage All Apps
        </button>
        {/* NEW TAB FOR REVIEWS */}
        <button
          onClick={() => setActiveTab("reviews")}
          className={`pb-4 px-2 font-bold text-sm transition ${activeTab === "reviews" ? "border-b-4 border-purple-600 text-purple-600" : "text-gray-500 hover:text-gray-700"}`}
        >
          AI Review Moderation
        </button>
      </div>

      {/* --- USERS TABLE --- */}
      {activeTab === "users" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
                <th className="px-6 py-4 font-semibold">User ID</th>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Roles</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">#{u.id}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">{u.displayName || u.name}</td>
                  <td className="px-6 py-4 text-gray-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-md">{u.roles || "USER"}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDeleteUser(u.id, u.displayName || u.name)}
                      className="text-red-600 hover:text-red-800 font-medium text-sm"
                    >
                      Delete Account
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- APPS TABLE --- */}
      {activeTab === "apps" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
                <th className="px-6 py-4 font-semibold">App ID</th>
                <th className="px-6 py-4 font-semibold">App Name</th>
                <th className="px-6 py-4 font-semibold">Developer</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appsList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500 italic">No apps published yet.</td>
                </tr>
              ) : (
                appsList.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">#{app.id}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">{app.name}</td>
                    <td className="px-6 py-4 text-gray-600">{app.developerName || "Unknown"}</td>
                    <td className="px-6 py-4">
                      <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md">{app.category}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteApp(app.id, app.name)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Remove App
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* --- NEW: REVIEWS AI MODERATION TAB --- */}
      {activeTab === "reviews" && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-6">User Reviews Moderation Queue</h2>
          
          <div className="space-y-4">
            {reviewsList.length === 0 ? (
              <p className="text-gray-500 italic">No reviews found in the system. (Make sure you have a GET /api/reviews endpoint!)</p>
            ) : (
              reviewsList.map((review) => (
                <div key={review.id} className="p-5 bg-gray-50 border border-gray-200 rounded-xl shadow-sm space-y-3">
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="text-sm font-bold text-gray-700">App ID #{review.appId} | User #{review.userId}</span>
                    <span className="bg-white text-yellow-600 font-bold text-xs px-3 py-1 rounded-full border border-yellow-200 shadow-sm">
                      {review.rating} ⭐
                    </span>
                  </div>
                  
                  <p className="text-gray-800 italic font-medium leading-relaxed">"{review.comment}"</p>

                  {/* AI Audit Action Strip */}
                  <div className="pt-3 flex flex-col gap-3">
                    <button
                      onClick={() => handleAnalyzeReview(review.id, review.comment)}
                      disabled={analyzingReviewId === review.id}
                      className="w-full sm:w-64 text-sm font-bold bg-purple-100 text-purple-800 border border-purple-300 px-4 py-2 rounded-lg hover:bg-purple-200 transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                    >
                      {analyzingReviewId === review.id ? "🤖 Auditing Text..." : "✨ Run AI Audit"}
                    </button>

                    {/* Display Results from Gemini */}
                    {reviewAnalysisResult[review.id] && (
                      <div className="bg-white border-2 border-purple-200 p-4 rounded-lg text-sm text-purple-900 whitespace-pre-wrap leading-relaxed shadow-inner">
                        <div className="font-black text-purple-800 mb-2 flex items-center gap-2 border-b border-purple-100 pb-2">
                          🤖 AI Moderator Assessment:
                        </div>
                        {reviewAnalysisResult[review.id]}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}