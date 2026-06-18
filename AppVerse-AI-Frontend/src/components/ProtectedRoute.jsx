import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useContext(AuthContext);

  // 1. If they aren't logged in at all, kick them to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. If this page requires specific roles (like Admin or Developer), check their role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If they don't have permission, kick them to the home page
    return <Navigate to="/" replace />;
  }

  // 3. If they pass the checks, let them see the page!
  return children;
}