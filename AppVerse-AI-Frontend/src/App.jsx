import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import AppListing from "./pages/AppListing"; // Imported our new component
import Login from "./pages/Login";
import DeveloperDashboard from "./pages/DeveloperDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AppDetails from "./pages/AppDetails";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AIRecommendations from "./pages/AIRecommendations";
import Register from "./pages/Register";


function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar /> 
      
      <main>
        <Routes>
          <Route path="/apps/:id" element={<AppDetails />} />
          {/* Marketplace Home Route */}
          <Route path="/" element={<AppListing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login" element={<Login />} />
<Route path="/register" element={<Register />} /> {/* <-- NEW ROUTE */}
          {/* AI Recommendation Engine Route */}
<Route path="/recommendations" element={<AIRecommendations />} />
          {/* Super Protected Admin Route */}
<Route 
  path="/admin" 
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboard />
    </ProtectedRoute>
  } 
/>
          {/* Public Routes */}
    <Route path="/" element={<AppListing />} />
    <Route path="/app/:id" element={<AppDetails />} /> {/* <-- ADD THIS LINE */}
    <Route path="/login" element={<Login />} />
    {/* Protected Analytics Route */}
<Route 
  path="/analytics" 
  element={
    <ProtectedRoute allowedRoles={["DEVELOPER", "ADMIN"]}>
      <AnalyticsDashboard />
    </ProtectedRoute>
  } 
/>
          {/* Protected Developer Route */}
          <Route 
            path="/developer" 
            element={
              <ProtectedRoute allowedRoles={["DEVELOPER", "ADMIN"]}>
                <DeveloperDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;