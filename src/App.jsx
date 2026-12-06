import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Browse from './pages/Browse';
import BookingForm from './pages/BookingForm';
import BookingDetails from './pages/BookingDetails';
import Receipt from './pages/Receipt';
import Track from './pages/Track';
import Dashboard from './pages/Dashboard';
import ProviderApply from './pages/ProviderApply';
import AdminDashboard from './pages/AdminDashboard';

// Providers and admins land on their own home instead of the customer catalogue.
function Home() {
  const { user } = useAuth();
  if (user?.role === 'Admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'Provider') return <Navigate to="/dashboard" replace />;
  return <Browse />;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          {/* Public: anyone with the QR code can see tracking info */}
          <Route path="/track/:trackingNumber" element={<Track />} />

          <Route
            path="/book/:providerId"
            element={
              <ProtectedRoute roles={['Customer']}>
                <BookingForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={['Customer', 'Provider']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute roles={['Customer', 'Provider', 'Admin']}>
                <BookingDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/receipt/:id"
            element={
              <ProtectedRoute roles={['Customer', 'Admin']}>
                <Receipt />
              </ProtectedRoute>
            }
          />
          <Route
            path="/provider/apply"
            element={
              <ProtectedRoute roles={['Provider']}>
                <ProviderApply />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
