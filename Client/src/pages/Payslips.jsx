import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
import Loading from "../components/Loading";
import PayslipList from "../components/payslip/payslipList";
import GeneratePayslipForm from "../components/payslip/GeneratePayslipForm";
import { useAuth } from "../context/AuthContext";

const Payslips = () => {
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { user } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  const fetchPayslips = useCallback(async () => {
    try {
      const res = await api.get("/payslips");
      setPayslips(res.data.data || []);
    } catch (error) {
      toast.error(
        error?.response?.data?.error ||
          error?.message ||
          "Failed to fetch payslips"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
  try {
    const res = await api.get("/employees");

    const employeeData = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.data)
        ? res.data.data
        : [];

    setEmployees(
      employeeData.filter((employee) => employee.isDeleted !== true)
    );
  } catch (error) {
    toast.error(
      error?.response?.data?.error ||
        error?.message ||
        "Failed to fetch employees"
    );
  }
}, []);

  useEffect(() => {
    fetchPayslips();

    if (isAdmin) {
      fetchEmployees();
    }
  }, [fetchPayslips, fetchEmployees, isAdmin]);

  const handleGeneratePayslip = async (formData) => {
  try {
    const res = await api.post("/payslips", {
      employeeId: formData.employeeId,
      month: Number(formData.month),
      year: Number(formData.year),
      basicSalary: Number(formData.basicSalary),
      allowances: Number(formData.allowances || 0),
      bonus: Number(formData.bonus || 0),
      deductions: Number(formData.deductions || 0),
    });

    if (res.data.success) {
      toast.success("Payslip generated successfully");
      setShowForm(false);
      await fetchPayslips();
    } else {
      toast.error("Payslip could not be generated");
    }
  } catch (error) {
    toast.error(
      error.response?.data?.error || "Failed to generate payslip"
    );
  }
};

  if (loading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="page-title">Payslips</h1>
          <p className="page-subtitle">
            {isAdmin
              ? "Generate and manage employee payslips"
              : "Your payslips"}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((previous) => !previous)}
            className="btn-primary"
          >
            {showForm ? "Cancel" : "+ Generate Payslip"}
          </button>
        )}
      </div>

      {showForm && isAdmin && (
        <div className="mb-8">
          <GeneratePayslipForm
            employees={employees}
            onSubmit={handleGeneratePayslip}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <PayslipList
        payslips={payslips}
        employees={employees}
        isAdmin={isAdmin}
      />
    </div>
  );
};

export default Payslips;