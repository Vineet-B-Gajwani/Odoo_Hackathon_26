import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/feedback/Toast';
import DashboardLayout from './components/layout/DashboardLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// App Pages
import Dashboard from './pages/dashboard/Dashboard';
import AssetList from './pages/assets/AssetList';
import AssetDetails from './pages/assets/AssetDetails';
import RegisterAsset from './pages/assets/RegisterAsset';
import Departments from './pages/departments/Departments';
import Employees from './pages/employees/Employees';
import Categories from './pages/categories/Categories';
import Allocations from './pages/allocations/Allocations';
import Transfers from './pages/transfers/Transfers';
import Bookings from './pages/bookings/Bookings';
import Maintenance from './pages/maintenance/Maintenance';
import Audits from './pages/audits/Audits';
import Reports from './pages/reports/Reports';
import Notifications from './pages/notifications/Notifications';
import Settings from './pages/settings/Settings';
import Profile from './pages/profile/Profile';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Dashboard Routes */}
              <Route path="/" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="assets" element={<AssetList />} />
                <Route path="assets/:id" element={<AssetDetails />} />
                <Route path="assets/register" element={<RegisterAsset />} />
                <Route path="departments" element={<Departments />} />
                <Route path="employees" element={<Employees />} />
                <Route path="categories" element={<Categories />} />
                <Route path="allocations" element={<Allocations />} />
                <Route path="transfers" element={<Transfers />} />
                <Route path="bookings" element={<Bookings />} />
                <Route path="maintenance" element={<Maintenance />} />
                <Route path="audits" element={<Audits />} />
                <Route path="reports" element={<Reports />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="settings" element={<Settings />} />
                <Route path="profile" element={<Profile />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
