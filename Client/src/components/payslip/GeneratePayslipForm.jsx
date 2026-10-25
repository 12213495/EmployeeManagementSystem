import { useState } from "react";

const GeneratePayslipForm = ({
  employees = [],
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    employeeId: "",
    month: String(new Date().getMonth() + 1),
    year: String(new Date().getFullYear()),
    basicSalary: "",
    allowances: "0",
    bonus: "0",
    deductions: "0",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const basicSalary = Number(formData.basicSalary) || 0;
  const allowances = Number(formData.allowances) || 0;
  const bonus = Number(formData.bonus) || 0;
  const deductions = Number(formData.deductions) || 0;

  const grossSalary = basicSalary + allowances + bonus;
  const netSalary = grossSalary - deductions;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.employeeId) {
      setError("Please select an employee.");
      return;
    }

    if (!formData.month || !formData.year) {
      setError("Please select a month and year.");
      return;
    }

    if (
      formData.basicSalary.trim() === "" ||
      !Number.isFinite(basicSalary) ||
      basicSalary <= 0 ||
      !Number.isFinite(allowances) ||
      allowances < 0 ||
      !Number.isFinite(bonus) ||
      bonus < 0 ||
      !Number.isFinite(deductions) ||
      deductions < 0
    ) {
      setError("Please enter valid salary amounts.");
      return;
    }

    if (deductions > grossSalary) {
      setError("Deductions cannot exceed gross salary.");
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Unable to generate payslip. Please try again.");
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit({
        employeeId: formData.employeeId,
        month: Number(formData.month),
        year: Number(formData.year),
        basicSalary,
        allowances: allowances + bonus,
        bonus,
        deductions,
        grossSalary,
        netSalary,
      });
    } catch (submitError) {
      setError(
        submitError?.response?.data?.error ||
          submitError?.message ||
          "Failed to generate payslip."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-2">
        Generate Payslip
      </h2>

      <p className="text-sm text-slate-500 mb-6">
        Enter salary details to generate a payslip.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="employeeId"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Employee
          </label>

          <select
            id="employeeId"
            name="employeeId"
            value={formData.employeeId}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-300 p-3"
          >
            <option value="">Select employee</option>

            {employees.map((employee) => (
              <option
                key={employee._id ?? employee.id}
                value={employee._id ?? employee.id}
              >
                {`${employee.firstName ?? ""} ${employee.lastName ?? ""}`.trim()}
                {employee.employeeId ? ` (${employee.employeeId})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="month"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Month
            </label>

            <select
              id="month"
              name="month"
              value={formData.month}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={String(index + 1)}>
                  {new Date(2000, index).toLocaleString("en-IN", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="year"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Year
            </label>

            <input
              id="year"
              type="number"
              name="year"
              value={formData.year}
              onChange={handleChange}
              min="2000"
              max="2100"
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="basicSalary"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Basic Salary (₹)
            </label>

            <input
              id="basicSalary"
              type="number"
              name="basicSalary"
              value={formData.basicSalary}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
              placeholder="Enter basic salary"
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          <div>
            <label
              htmlFor="allowances"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Allowances (₹)
            </label>

            <input
              id="allowances"
              type="number"
              name="allowances"
              value={formData.allowances}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          <div>
            <label
              htmlFor="bonus"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Bonus (₹)
            </label>

            <input
              id="bonus"
              type="number"
              name="bonus"
              value={formData.bonus}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          <div>
            <label
              htmlFor="deductions"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Deductions (₹)
            </label>

            <input
              id="deductions"
              type="number"
              name="deductions"
              value={formData.deductions}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Gross Salary</span>
            <span className="font-medium">
              {formatCurrency(grossSalary)}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Deductions</span>
            <span className="text-rose-600">
              {formatCurrency(deductions)}
            </span>
          </div>

          <div className="flex justify-between border-t border-slate-200 pt-3">
            <span className="font-semibold text-slate-800">
              Net Salary
            </span>
            <span className="font-bold text-emerald-600">
              {formatCurrency(netSalary)}
            </span>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary disabled:opacity-50"
          >
            {submitting ? "Generating..." : "Generate Payslip"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GeneratePayslipForm;