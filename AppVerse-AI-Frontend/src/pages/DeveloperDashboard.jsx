import { useState, useContext, useEffect } from "react";
import { useForm } from "react-hook-form";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function DeveloperDashboard() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { user } = useContext(AuthContext);
  
  const [successMessage, setSuccessMessage] = useState("");
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States for managing existing apps
  const [myApps, setMyApps] = useState([]);
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [updateVersion, setUpdateVersion] = useState("");
  const [updateNotes, setUpdateNotes] = useState("");

  // Fetch developer's apps on load
  useEffect(() => {
    const fetchMyApps = async () => {
      try {
        if (user && user.id) {
          const res = await api.get(`/apps/developer/${user.id}`);
          setMyApps(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch your apps:", err);
      }
    };
    fetchMyApps();
  }, [user]);

  // --- PUBLISH NEW APP LOGIC ---
  const onSubmit = async (data) => {
    setApiError("");
    setIsSubmitting(true);

    try {
      const newAppPayload = {
        name: data.appName,
        category: data.category,
        version: data.version,
        priceType: data.priceType,
        priceAmount: data.priceAmount ? parseFloat(data.priceAmount) : 0.0,
        description: data.description,
        developerId: user.id,
        developer: user.name,
        rating: 0.0,
        reviewsCount: 0
      };

      await api.post("/apps/publish", newAppPayload);

      setSuccessMessage(`Success! ${data.appName} has been published.`);
      reset();
      
      // Refresh the app list so the new app appears!
      const res = await api.get(`/apps/developer/${user.id}`);
      setMyApps(res.data);
      
      setTimeout(() => setSuccessMessage(""), 4000);

    } catch (err) {
      console.error("Failed to publish app:", err);
      setApiError("Failed to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- PUSH UPDATE LOGIC ---
  const handlePushUpdate = async (appId) => {
    if (!updateVersion.trim() || !updateNotes.trim()) {
      alert("Both Version Number and Release Notes are required!");
      return;
    }

    try {
      // Calls the new backend endpoint we built
      await api.post(`/apps/${appId}/version?version=${updateVersion}&releaseNotes=${encodeURIComponent(updateNotes)}`);
      
      alert(`Update ${updateVersion} successfully pushed!`);
      
      // Refresh the app list to show the new current version
      const res = await api.get(`/apps/developer/${user.id}`);
      setMyApps(res.data);
      
      // Close the update panel
      setUpdatingAppId(null);
      setUpdateVersion("");
      setUpdateNotes("");
    } catch (err) {
      alert("Failed to push update. Ensure your backend is running.");
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">Developer Console</h1>
        <p className="text-gray-500 mt-2">Publish applications, track versions, and manage release notes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- LEFT COLUMN: PUBLISH NEW APP FORM --- */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-fit">
          <h2 className="text-lg font-bold mb-4 border-b pb-2">Publish New App</h2>

          {successMessage && <div className="mb-4 text-xs font-bold bg-green-50 text-green-700 p-3 rounded">{successMessage}</div>}
          {apiError && <div className="mb-4 text-xs font-bold bg-red-50 text-red-600 p-3 rounded">{apiError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">App Name</label>
              <input type="text" {...register("appName", { required: true })} className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
              <select {...register("category", { required: true })} className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                <option value="">Select Category...</option>
                <option value="Analytics">Analytics</option>
                <option value="Productivity">Productivity</option>
                <option value="Security">Security</option>
                <option value="Games">Games</option>
              </select>
            </div>

            <div className="flex space-x-3">
              <div className="w-1/2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Price Type</label>
                <select {...register("priceType")} className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div className="w-1/2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Price ($)</label>
                <input type="number" step="0.01" min="0" {...register("priceAmount")} className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0.00" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Initial Version</label>
              <input type="text" {...register("version", { required: true })} className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="v1.0" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
              <textarea {...register("description", { required: true })} rows="3" className="w-full px-3 py-2 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" placeholder="Core features..."></textarea>
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-gray-900 text-white font-bold py-2 rounded transition hover:bg-gray-800 disabled:bg-gray-400">
              {isSubmitting ? "Publishing..." : "Publish App"}
            </button>
          </form>
        </div>

        {/* --- RIGHT COLUMN: MANAGE EXISTING APPS (VERSION CONTROL) --- */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-800">My Published Applications</h2>
            </div>
            
            <div className="divide-y divide-gray-100 p-6">
              {myApps.length === 0 ? (
                <p className="text-gray-500 italic text-center py-8">You haven't published any applications yet.</p>
              ) : (
                myApps.map(app => (
                  <div key={app.id} className="py-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-blue-600">{app.name}</h3>
                        <p className="text-xs text-gray-500 font-mono mt-1">Current Release: v{app.version}</p>
                      </div>
                      <button 
                        onClick={() => setUpdatingAppId(updatingAppId === app.id ? null : app.id)}
                        className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded text-sm font-bold hover:bg-blue-100 transition"
                      >
                        {updatingAppId === app.id ? "Cancel Update" : "Push Update"}
                      </button>
                    </div>

                    {/* Expandable Version Control Panel */}
                    {updatingAppId === app.id && (
                      <div className="mt-4 bg-blue-50/50 border border-blue-100 p-4 rounded-lg">
                        <h4 className="text-sm font-bold text-blue-900 mb-3">Push New Version for {app.name}</h4>
                        <div className="flex space-x-3 mb-3">
                          <input 
                            type="text" 
                            placeholder="New Version (e.g., v1.1)" 
                            value={updateVersion}
                            onChange={(e) => setUpdateVersion(e.target.value)}
                            className="w-1/3 px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <input 
                            type="text" 
                            placeholder="Release Notes (e.g., Fixed bugs, added dark mode...)" 
                            value={updateNotes}
                            onChange={(e) => setUpdateNotes(e.target.value)}
                            className="w-2/3 px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <button 
                          onClick={() => handlePushUpdate(app.id)}
                          className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm font-bold hover:bg-blue-700 transition"
                        >
                          Confirm & Release
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}