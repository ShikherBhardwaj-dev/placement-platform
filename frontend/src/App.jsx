import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Drives from './pages/Drives'
import DriveDetail from './pages/DriveDetail'
import Applications from './pages/Applications'
import StudentTests from './pages/StudentTests'
import TakeTest from './pages/TakeTest'
import TestResult from './pages/TestResult'
import StudentProgress from './pages/StudentProgress'
import AdminCompanies from './pages/AdminCompanies'
import AdminDrives from './pages/AdminDrives'
import AdminApplications from './pages/AdminApplications'
import AdminQuestions from './pages/AdminQuestions'
import AdminTests from './pages/AdminTests'
import AdminCreateTest from './pages/AdminCreateTest'

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="drives" element={<Drives />} />
          <Route path="drives/:id" element={<DriveDetail />} />
          <Route path="applications" element={<Applications />} />
          <Route path="tests" element={<StudentTests />} />
          <Route path="tests/:id/take" element={<TakeTest />} />
          <Route path="tests/:id/result" element={<TestResult />} />
          <Route path="progress" element={<StudentProgress />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="companies" element={<AdminCompanies />} />
          <Route path="drives" element={<AdminDrives />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="questions" element={<AdminQuestions />} />
          <Route path="tests" element={<AdminTests />} />
          <Route path="tests/create" element={<AdminCreateTest />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'student') return <Navigate to="/student" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<RootRedirect />} />
      <Route path="/student/*" element={<ProtectedRoute role="student" />}>
        <Route path="*" element={<DashboardLayout />} />
      </Route>
      <Route path="/admin/*" element={<ProtectedRoute role="admin" />}>
        <Route path="*" element={<AdminLayout />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
