import { Inngest } from "inngest";
import Attendance from "../modals/Attendance.js";
import Employee from "../modals/Employee.js";
import LeaveApplication from "../modals/LeaveApplication.js";
import sendEmail from "../config/nodemailer.js";

export const inngest = new Inngest({
  id: "EmployeeManagementSystem",
});

// Auto check-out
const autoCheckOut = inngest.createFunction(
  {
    id: "auto-check-out",
    triggers: [{ event: "employee/check-out" }],
  },
  async ({ event, step }) => {
    const { employeeId, attendanceId } = event.data;

    await step.sleep("wait-for-the-9-hours", "9h");

    let attendance = await step.run("get-attendance", () =>
      Attendance.findById(attendanceId).lean()
    );

    if (!attendance || attendance.checkOut) return;

    const employee = await step.run("get-employee", () =>
      Employee.findById(employeeId).lean()
    );

    if (employee?.email) {
      await step.run("send-checkout-reminder", async () => {
        await sendEmail({
          to: employee.email,
          subject: "Attendance Check-Out Reminder",
          body: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Hi ${employee.firstName},</h2>
              <p>Please remember to check out of your attendance.</p>
              <p>Department: ${employee.department || "N/A"}</p>
              <p>Best Regards,<br />QuickEMS HR Team</p>
            </div>
          `,
        });
      });
    }

    await step.sleep("wait-for-the-1-hour", "1h");

    await step.run("auto-checkout-if-needed", async () => {
      const latestAttendance = await Attendance.findById(attendanceId);

      if (latestAttendance && !latestAttendance.checkOut) {
        const checkInTime = new Date(latestAttendance.checkIn);

        latestAttendance.checkOut = new Date(
          checkInTime.getTime() + 10 * 60 * 60 * 1000
        );

        latestAttendance.WorkingHours = 10;
        await latestAttendance.save();
      }
    });
  }
);

// Leave application reminder
const leaveApplicationRemainder = inngest.createFunction(
  {
    id: "leave-application-reminder",
    triggers: [{ event: "leave/pending" }],
  },
  async ({ event, step }) => {
    const { leaveApplicationId } = event.data;

    await step.sleep("wait-for-24-hours", "24h");

    const leaveApplication = await step.run(
      "get-leave-application",
      () => LeaveApplication.findById(leaveApplicationId).lean()
    );

    if (leaveApplication?.status !== "PENDING") return;

    await step.run("send-leave-reminder", async () => {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: "Leave Application Reminder",
        body: `
          <div style="font-family: Arial, sans-serif;">
            <h2>Leave Application Reminder</h2>
            <p>A leave application is still pending approval.</p>
            <p>Application ID: ${leaveApplicationId}</p>
            <p>Please review it in QuickEMS.</p>
          </div>
        `,
      });
    });
  }
);

// Attendance reminder cron: 11:30 AM IST, Monday to Saturday
const attendanceReminderCron = inngest.createFunction(
  {
    id: "attendance-reminder-cron",
    triggers: [cron("TZ=Asia/Kolkata 30 9 * * 1-6")],
  },
  async ({ step }) => {
    const today = await step.run("get-today-date", () => {
      const dateString = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
      });

      const startUTC = new Date(`${dateString}T00:00:00+05:30`);
      const endUTC = new Date(
        startUTC.getTime() + 24 * 60 * 60 * 1000
      );

      return {
        startUTC: startUTC.toISOString(),
        endUTC: endUTC.toISOString(),
      };
    });

    const activeEmployees = await step.run(
      "get-active-employees",
      async () => {
        const employees = await Employee.find({
          isDeleted: { $ne: true },
          employmentStatus: "ACTIVE",
        }).lean();

        return employees.map((employee) => ({
          _id: employee._id.toString(),
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          department: employee.department,
        }));
      }
    );

    const onLeaveIds = await step.run("get-on-leave-ids", async () => {
      const leaves = await LeaveApplication.find({
        status: "APPROVED",
        startDate: { $lt: new Date(today.endUTC) },
        endDate: { $gte: new Date(today.startUTC) },
      }).lean();

      return leaves.map((leave) => leave.employeeId.toString());
    });

    const checkedInIds = await step.run(
      "get-checked-in-ids",
      async () => {
        const attendances = await Attendance.find({
          date: {
            $gte: new Date(today.startUTC),
            $lt: new Date(today.endUTC),
          },
        }).lean();

        return attendances.map((attendance) =>
          attendance.employeeId.toString()
        );
      }
    );

    const absentEmployees = activeEmployees.filter(
      (employee) =>
        !onLeaveIds.includes(employee._id) &&
        !checkedInIds.includes(employee._id)
    );

    await step.run("send-attendance-reminders", async () => {
      await Promise.all(
        absentEmployees
          .filter((employee) => employee.email)
          .map((employee) =>
            sendEmail({
              to: employee.email,
              subject: "Attendance Reminder — Please Mark Your Attendance",
              body: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                  <h2>Hi ${employee.firstName},</h2>
                  <p>Our records show that you haven't marked your attendance today.</p>
                  <p>Please check in as soon as possible or contact your administrator if you need assistance.</p>
                  <p>Department: ${employee.department || "N/A"}</p>
                  <p>Best Regards,<br /><strong>QuickEMS</strong></p>
                </div>
              `,
            })
          )
      );
    });

    return {
      totalActive: activeEmployees.length,
      onLeave: onLeaveIds.length,
      checkedIn: checkedInIds.length,
      absent: absentEmployees.length,
    };
  }
);

export const functions = [
  autoCheckOut,
  leaveApplicationRemainder,
  attendanceReminderCron,
];