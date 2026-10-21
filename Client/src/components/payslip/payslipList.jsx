
import React from "react";
import { Printer, FileText } from "lucide-react";

const PayslipList = ({
  payslips = [],
  employees = [],
  isAdmin = true,
}) => {
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const getEmployee = (payslip) => {
    if (payslip.employee && typeof payslip.employee === "object") {
      return payslip.employee;
    }

    const employeeId =
      payslip.employeeId ??
      payslip.employee?._id ??
      payslip.employee?._id;

    return employees.find(
      (employee) =>
        String(employee._id ?? employee.id) === String(employeeId)
    );
  };

  const getMonth = (payslip) => {
    if (payslip.month && payslip.year) {
      return new Date(
        Number(payslip.year),
        Number(payslip.month) - 1
      ).toLocaleString("en-IN", {
        month: "long",
        year: "numeric",
      });
    }

    return payslip.payPeriod ?? payslip.salaryMonth ?? "—";
  };

  const getSalary = (payslip) => {
    const basic = Number(
      payslip.basicSalary ?? payslip.basic ?? 0
    );
    const allowances = Number(payslip.allowances ?? 0);
    const deductions = Number(payslip.deductions ?? 0);

    const gross =
      payslip.grossSalary != null
        ? Number(payslip.grossSalary)
        : basic + allowances;

    const net =
      payslip.netSalary != null
        ? Number(payslip.netSalary)
        : payslip.netPay != null
        ? Number(payslip.netPay)
        : gross - deductions;

    return { gross, deductions, net };
  };

  const handlePrint = (payslip) => {
    const employee = getEmployee(payslip);
    const { gross, deductions, net } = getSalary(payslip);
    const employeeName = employee
      ? `${employee.firstName ?? ""} ${employee.lastName ?? ""}`.trim()
      : "Employee";

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print the payslip.");
      return;
    }

    const escapeHtml = (value) =>
      String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Employee Payslip</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 32px;
              color: #1e293b;
            }
            h1 { color: #0f172a; }
            .muted { color: #64748b; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 24px;
            }
            th, td {
              border: 1px solid #e2e8f0;
              padding: 12px;
              text-align: left;
            }
            th { background: #f1f5f9; }
            .net {
              font-size: 20px;
              font-weight: bold;
              margin-top: 24px;
            }
          </style>
        </head>
        <body>
          <h1>Employee Payslip</h1>
          <p class="muted">Salary statement</p>
          <p><strong>Employee:</strong> ${escapeHtml(employeeName)}</p>
          <p><strong>Pay period:</strong> ${escapeHtml(getMonth(payslip))}</p>
          <p><strong>Status:</strong> ${escapeHtml(payslip.status ?? "PENDING")}</p>
          <table>
            <tr><th>Description</th><th>Amount</th></tr>
            <tr><td>Gross Salary</td><td>${escapeHtml(formatCurrency(gross))}</td></tr>
            <tr><td>Deductions</td><td>${escapeHtml(formatCurrency(deductions))}</td></tr>
          </table>
          <p class="net">Net Salary: ${escapeHtml(formatCurrency(net))}</p>
          <script>
            window.onload = () => window.print();
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  return (
    <div className="card overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-800">
          Payslip Records
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {payslips.length} payslip(s) found
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="table-modern w-full">
          <thead>
            <tr>
              {isAdmin && <th>Employee</th>}
              <th>Pay Period</th>
              <th>Gross Salary</th>
              <th>Deductions</th>
              <th>Net Salary</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {payslips.length === 0 ? (
              <tr>
                <td
                  colSpan={isAdmin ? 7 : 6}
                  className="text-center py-12"
                >
                  <FileText className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  <p className="font-medium text-slate-600">
                    No payslips found
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    Generate a payslip to see it here.
                  </p>
                </td>
              </tr>
            ) : (
              payslips.map((payslip, index) => {
                const employee = getEmployee(payslip);
                const { gross, deductions, net } = getSalary(payslip);

                return (
                  <tr key={payslip._id ?? payslip.id ?? index}>
                    {isAdmin && (
                      <td>
                        <div className="font-medium text-slate-800">
                          {employee
                            ? `${employee.firstName ?? ""} ${employee.lastName ?? ""}`.trim()
                            : "Unknown Employee"}
                        </div>
                        <div className="text-xs text-slate-400">
                          {employee?.employeeId ?? employee?.email ?? ""}
                        </div>
                      </td>
                    )}

                    <td className="whitespace-nowrap">
                      {getMonth(payslip)}
                    </td>

                    <td className="whitespace-nowrap">
                      {formatCurrency(gross)}
                    </td>

                    <td className="whitespace-nowrap text-rose-600">
                      {formatCurrency(deductions)}
                    </td>

                    <td className="whitespace-nowrap font-semibold text-slate-800">
                      {formatCurrency(net)}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          payslip.status === "PAID"
                            ? "badge-success"
                            : payslip.status === "CANCELLED"
                            ? "badge-danger"
                            : "badge-warning"
                        }`}
                      >
                        {payslip.status ?? "PENDING"}
                      </span>
                    </td>

                    <td>
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => handlePrint(payslip)}
                          title="Print payslip"
                          className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PayslipList;
