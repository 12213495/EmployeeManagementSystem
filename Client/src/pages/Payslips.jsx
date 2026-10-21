
import { useCallback, useEffect, useState } from "react";
import {
  dummyPayslipData,
  dummyEmployeeData,
} from "../assets/assets";
import Loading from "../components/Loading";
import PayslipList from "../components/payslip/payslipList";
import GeneratePayslipForm from "../components/payslip/GeneratePayslipForm";

const Payslips = () => {
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const isAdmin = true;

  const fetchPayslips = useCallback(async () => {
    try {
      setPayslips(dummyPayslipData || []);
      setEmployees(dummyEmployeeData || []);
    } catch (error) {
      console.error("Failed to load payslips:", error);
    } finally {
      setTimeout(() => setLoading(false), 1000);
    }
  }, []);

  useEffect(() => {
    fetchPayslips();
  }, [fetchPayslips]);

  const handleGeneratePayslip = () => {
    setShowForm(false);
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
