import { Navigate } from "react-router-dom";
import { getSession } from "@/services/sessionStorage";

function ProtectedRoute({ children }) {
  try {
    const session = getSession();
    if (!session) {
      return <Navigate to="/auth/login" replace />;
    }
    return children;
  } catch {
    return <Navigate to="/auth/login" replace />;
  }
}

export default ProtectedRoute;
