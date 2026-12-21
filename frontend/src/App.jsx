import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout.jsx";
import CartoonifyImage from "./pages/CartoonifyImage.jsx";
import HelpSupport from "./pages/HelpSupport.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import MyCreations from "./pages/MyCreations.jsx";
import Profile from "./pages/Profile.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Settings from "./pages/Settings.jsx";
import Signup from "./pages/Signup.jsx";
import Transactions from "./pages/Transactions.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function ProtectedRoute({ children }) {
  const { user, loadingProfile } = useAuth();
  if (loadingProfile) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f5fb] text-sm font-bold text-[#6f42e8]">
        Loading Toonify...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Home />} />
      <Route path="/how-it-works" element={<Home />} />
      <Route path="/features" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<CartoonifyImage />} />
        <Route path="cartoonify" element={<CartoonifyImage />} />
        <Route path="creations" element={<MyCreations />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="support" element={<HelpSupport />} />
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
