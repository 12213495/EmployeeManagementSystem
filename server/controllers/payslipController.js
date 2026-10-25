import Employee from "../modals/Employee.js";
import Payslip from "../modals/PaySlip.js";

// Create Payslip
// POST /api/payslips
export const createPayslip = async (req, res) => {
  try {
    const {
      employeeId,
      month,
      year,
      basicSalary,
      allowances,
      bonus,
      deductions,
    } = req.body;

    if (
      !employeeId ||
      !month ||
      !year ||
      basicSalary === undefined ||
      basicSalary === ""
    ) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      isDeleted: { $ne: true },
    });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const salary = Number(basicSalary);
    const allowanceAmount = Number(allowances || 0);
    const bonusAmount = Number(bonus || 0);
    const deductionAmount = Number(deductions || 0);

    if (
      !Number.isFinite(salary) ||
      salary <= 0 ||
      !Number.isFinite(allowanceAmount) ||
      allowanceAmount < 0 ||
      !Number.isFinite(bonusAmount) ||
      bonusAmount < 0 ||
      !Number.isFinite(deductionAmount) ||
      deductionAmount < 0
    ) {
      return res.status(400).json({ error: "Invalid salary amounts" });
    }

    const grossSalary = salary + allowanceAmount + bonusAmount;
    const netSalary = grossSalary - deductionAmount;

    if (deductionAmount > grossSalary) {
      return res.status(400).json({
        error: "Deductions cannot exceed gross salary",
      });
    }

    const payslip = await Payslip.create({
      employeeId,
      month: Number(month),
      year: Number(year),
      basicSalary: salary,
      allowances: allowanceAmount,
      bonus: bonusAmount,
      deductions: deductionAmount,
      grossSalary,
      netSalary,
    });

    return res.status(201).json({
      success: true,
      data: payslip,
    });
  } catch (error) {
    console.error("Create payslip error:", error);

    return res.status(500).json({
      error: "Failed to create payslip",
    });
  }
};

// Get Payslips
// GET /api/payslips
export const getPayslips = async (req, res) => {
  try {
    const session = req.session;

    if (!session?.userId || !session?.role) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (session.role === "ADMIN") {
      const payslips = await Payslip.find()
        .populate({
          path: "employeeId",
          match: { isDeleted: { $ne: true } },
        })
        .sort({ createdAt: -1 });

      const data = payslips
        .filter((payslip) => payslip.employeeId)
        .map((payslip) => {
          const obj = payslip.toObject();

          return {
            ...obj,
            id: obj._id.toString(),
            employee: obj.employeeId,
            employeeId: obj.employeeId._id.toString(),
          };
        });

      return res.status(200).json({ data });
    }

    const employee = await Employee.findOne({
      userId: session.userId,
      isDeleted: { $ne: true },
    });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const payslips = await Payslip.find({
      employeeId: employee._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const data = payslips.map((payslip) => ({
      ...payslip,
      id: payslip._id.toString(),
      employeeId: payslip.employeeId.toString(),
    }));

    return res.status(200).json({ data });
  } catch (error) {
    console.error("Get payslips error:", error);

    return res.status(500).json({
      error: "Failed to fetch payslips",
    });
  }
};

// Get Payslip by ID
// GET /api/payslips/:id
export const getPayslipById = async (req, res) => {
  try {
    const payslip = await Payslip.findById(req.params.id)
      .populate({
        path: "employeeId",
        match: { isDeleted: { $ne: true } },
      })
      .lean();

    if (!payslip) {
      return res.status(404).json({ error: "Payslip not found" });
    }

    if (!payslip.employeeId) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const result = {
      ...payslip,
      id: payslip._id.toString(),
      employee: payslip.employeeId,
      employeeId: payslip.employeeId._id.toString(),
    };

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get payslip by ID error:", error);

    return res.status(500).json({
      error: "Failed to fetch payslip",
    });
  }
};