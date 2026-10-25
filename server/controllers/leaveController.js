
import LeaveApplication from "../modals/LeaveApplication.js";
import Employee from "../modals/Employee.js";
import "../modals/User.js";
import { inngest } from "../inngest/index.js";

// Create leave
// POST /api/leave
export const createLeave = async (req, res) => {
  try {
    const session = req.session;
    const employee = await Employee.findOne({ userId: session.userId });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    if (employee.isDeleted) {
      return res.status(403).json({
        error: "Your account is deactivated. You cannot apply for leave.",
      });
    }

    const { type, startDate, endDate, reason } = req.body;

    if (!type || !startDate || !endDate || !reason) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (new Date(startDate) < today || new Date(endDate) < today) {
      return res.status(400).json({
        error: "Leave dates must be in the future",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        error: "End date cannot be before start date",
      });
    }

    const leave = await LeaveApplication.create({
      employeeId: employee._id,
      type,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason,
      status: "PENDING",
    });

    await inngest.send({
      name: "leave/pending",
      data: {
        leaveApplicationId: leave._id.toString(),
      },
    });

    return res.json({ success: true, data: leave });
  } catch (error) {
    console.error("Create leave error:", error);
    return res.status(500).json({ error: "Failed to create leave application" });
  }
};

// Get leaves
// GET /api/leave

export const getLeaves = async (req, res) => {
  try {
    const session = req.session;
    console.log("Authenticated user:", session);

    const isAdmin =
      session?.role === "ADMIN" ||
      session?.role_type === "ADMIN";

    if (isAdmin) {
      const status = req.query.status;
      const where = status ? { status } : {};

      const leaves = await LeaveApplication.find(where)
        .populate("employeeId")
        .sort({ createdAt: -1 });

      const result = leaves.map((leave) => {
        const obj = leave.toObject();

        return {
          ...obj,
          id: obj._id.toString(),
          employee: obj.employeeId,
          employeeId: obj.employeeId?._id?.toString(),
        };
      });

      return res.json({ data: result });
    }

    const employee = await Employee.findOne({
      userId: session.userId,
    });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const leaves = await LeaveApplication.find({
      employeeId: employee._id,
    }).sort({ createdAt: -1 });

    return res.json({
      data: leaves,
      employee: {
        ...employee.toObject(),
        id: employee._id.toString(),
      },
    });
  } catch (error) {
    console.error("Get leaves error:", error);
    return res.status(500).json({
      error: error.message || "Failed to fetch leave applications",
    });
  }
};

// Update leave
// PATCH /api/leave/:id
export const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const leave = await LeaveApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!leave) {
      return res.status(404).json({ error: "Leave application not found" });
    }

    return res.json({ success: true, data: leave });
  } catch (error) {
    console.error("Update leave status error:", error);
    return res.status(500).json({ error: "Failed to update leave status" });
  }
};
