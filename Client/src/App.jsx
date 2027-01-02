import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router-dom";

import LoginForm from "./components/LoginForm";
import Layout from "./pages/Layout";
import LoginLanding from "./pages/LoginLanding";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Leave from "./pages/Leave";
import Payslips from "./pages/Payslips";
import Attendance from "./pages/Attendance";
import Settings from "./pages/Settings";
import PrintPaySlip from "./pages/PrintPaySlip";
import Register from "./pages/Register";


const App = () => {
  return (
    <>
    <Toaster />
    <Routes>
  <Route path="/login" element={<LoginLanding />} />
  <Route path="/login/admin" element={<LoginForm role="admin" title="Admin Login" subtitle="Login as an administrator" />} />
  <Route path="/login/employee" element={<LoginForm role="employee" title="Employee Login" subtitle="Login as an employee" />} />
  <Route path="/register" element={<Register />} />

  <Route element={<Layout />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/employees" element={<Employees />} />
    <Route path="/leave" element={<Leave />} />
    <Route path="/payslips" element={<Payslips />} />
    <Route path="/attendance" element={<Attendance />} />
    <Route path="/settings" element={<Settings />} />
  </Route>

  <Route path="/printpayslip" element={<PrintPaySlip />} />
  <Route path="*" element={<Navigate to="/dashboard" replace />} />
</Routes>
    
    </>
  )
}

export default App