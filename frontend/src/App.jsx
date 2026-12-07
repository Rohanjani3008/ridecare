import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CursorEffect from './components/CursorEffect';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DealerDashboard from './pages/dealer/Dashboard';
import ActiveBookings from './pages/dealer/ActiveBookings';
import WorkerAssignment from './pages/dealer/WorkerAssignment';
import ClientDashboard from './pages/client/Dashboard';
import MyVehicles from './pages/client/MyVehicles';
import RegisterVehicle from './pages/client/RegisterVehicle';
import VehicleDetail from './pages/client/VehicleDetail';
import NewBooking from './pages/client/NewBooking';
import BookingHistory from './pages/client/BookingHistory';
import BookingDetail from './pages/client/BookingDetail';
import NotificationPreferences from './pages/client/NotificationPreferences';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-chassis-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      <CursorEffect />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Client Protected Routes */}
          <Route
            path="/client"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <ClientDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <ClientDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Vehicle Routes */}
          <Route
            path="/client/vehicles"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <MyVehicles />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/vehicles/new"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <RegisterVehicle />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/vehicles/:id"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <VehicleDetail />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Booking & Scheduling Routes */}
          <Route
            path="/client/bookings"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <BookingHistory />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/bookings/new"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <NewBooking />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/bookings/:id"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <BookingDetail />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/notifications/preferences"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <NotificationPreferences />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/notifications"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="CLIENT">
                  <NotificationPreferences />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Dealer Protected Routes */}
          <Route
            path="/dealer"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="DEALER">
                  <DealerDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dealer/bookings"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="DEALER">
                  <ActiveBookings />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dealer/workers"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="DEALER">
                  <WorkerAssignment />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dealer/*"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="DEALER">
                  <DealerDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
                <h1 className="text-5xl font-extrabold text-brand-500 font-mono">404</h1>
                <p className="text-lg text-slate-300 mt-2">Bay or route not found</p>
                <a href="/" className="mt-4 text-xs text-brand-400 hover:underline">
                  Return to Home
                </a>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
