import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { ProtectedRoute, PublicOnlyRoute } from '../components/ProtectedRoute.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { ProfilePage } from '../features/auth/ProfilePage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { TripsListPage } from '../features/trips/TripsListPage.jsx';
import { CreateTripPage } from '../features/trips/CreateTripPage.jsx';
import { TripDetailPage } from '../features/trips/TripDetailPage.jsx';
import { NotFoundPage } from '../components/NotFoundPage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/trips" element={<TripsListPage />} />
              <Route path="/trips/new" element={<CreateTripPage />} />
              <Route path="/trips/:tripId" element={<TripDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
