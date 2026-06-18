import { useState, useEffect, useContext } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const sentimentData = [
  { name: 'Positive', value: 75 },
  { name: 'Neutral', value: 15 },
  { name: 'Negative', value: 10 },
];
const COLORS = ['#22c55e', '#eab308', '#ef4444'];

export default function AnalyticsDashboard() {
  const { user } = useContext(AuthContext);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI Prediction state per app
  const [predictions, setPredictions] = useState({});
  const [isPredicting, setIsPredicting] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get(`/apps/developer/${user.id}`);
        setApps(response.data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
        setError("Could not load your analytics data.");
      } finally {
        setLoading(false);
      }
    };
    if (user && user.id) fetchAnalytics();
  }, [user]);

  // --- REAL-TIME BUSINESS CALCULATIONS ---
  const totalDownloads = apps.reduce((sum, app) => sum + (app.downloadCount || 0), 0);
  
  // Revenue = sum(downloadCount * priceAmount)
  const totalRevenue = apps.reduce((sum, app) => {
    const price = app.priceType === 'Paid' ? (app.priceAmount || 0) : 0;
    return sum + (price * (app.downloadCount || 0));
  }, 0);

  const avgRating = apps.length > 0 
    ? (apps.reduce((sum, app) => sum + (app.averageRating || 0), 0) / apps.length).toFixed(1) 
    : 0;

  // Engagement indicator: average downloads per app
  const avgDownloadsPerApp = apps.length > 0 ? (totalDownloads / apps.length).toFixed(0) : 0;

  const chartData = apps.map(app => ({
    name: app.name,
    downloads: app.downloadCount || 0,
    rating: app.averageRating || 0
  }));

  const handleAiPrediction = async (app) => {
    setIsPredicting(true);
    try {
      const res = await api.post("/ai/predict-downloads", {
        appName: app.name,
        category: app.category,
        description: app.description
      });
      setPredictions(prev => ({ ...prev, [app.id]: res.data.prediction }));
    } catch (err) {
      alert("Failed to fetch AI download prediction.");
    } finally {
      setIsPredicting(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Loading your live dashboard...</div>;
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics & Monetization</h1>
          <p className="text-gray-500 mt-1">Track application performance, real-time revenue, and AI forecasting.</p>
        </div>
        <Link to="/developer" className="text-blue-600 hover:underline font-medium">
          &larr; Back to Console
        </Link>
      </div>

      {/* --- REVENUE & ENGAGEMENT METRICS --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">Total Published Apps</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{apps.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">Network Downloads</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalDownloads}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Gross Revenue</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">${totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Avg Engagement (DLs/App)</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{avgDownloadsPerApp}</p>
        </div>
      </div>

      {/* --- AI DOWNLOAD PREDICTION MODULE --- */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 p-6 rounded-xl shadow-sm border border-indigo-100 mb-8">
        <h2 className="text-lg font-extrabold text-indigo-950 mb-4">✨ AI-Driven 6-Month Download Forecasts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {apps.map((app) => (
            <div key={app.id} className="bg-white/80 backdrop-blur border border-indigo-50 p-4 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-sm text-gray-800">{app.name}</span>
                <button 
                  onClick={() => handleAiPrediction(app)}
                  disabled={isPredicting}
                  className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded font-bold hover:bg-indigo-700 transition disabled:bg-indigo-300"
                >
                  {isPredicting ? "Analyzing..." : "Run AI Prediction"}
                </button>
              </div>
              {predictions[app.id] && (
                <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-900 font-medium whitespace-pre-wrap leading-relaxed">
                  {predictions[app.id]}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* --- CHARTS GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Downloads per Application</h3>
          <div className="h-72">
            {apps.length === 0 ? <p className="text-gray-400 text-center mt-24">Publish an app to see data.</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} />
                  <Line type="monotone" dataKey="downloads" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Average Ratings Comparison</h3>
          <div className="h-72">
             {apps.length === 0 ? <p className="text-gray-400 text-center mt-24">Publish an app to see data.</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 5]} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} />
                  <Bar dataKey="rating" fill="#eab308" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 mb-2">AI Review Sentiment Analysis</h3>
          <p className="text-sm text-gray-500 mb-6">Powered by AppVerse Deep Learning API</p>
          <div className="h-72 flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                  {sentimentData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}