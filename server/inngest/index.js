import { Inngest } from "inngest";
import Attendance from "../modals/Attendance.js";
import Employee from "../modals/Employee.js";
import LeaveApplication from "../modals/LeaveApplication.js";
import sendEmail from "../config/nodemailer.js";

// Create a client to send and receive events
export const inngest = new Inngest({ id: "EmployeeManagementSystem" });

const autoCheckOut = inngest.createFunction(
  {
    id: "auto-check-out",
    event: "employee/check-out",
  },
  async ({ event, step }) => {
    const { employeeId, attendanceId } = event.data;

    // Wait for 9 hours
    await step.sleepUntil(
      "wait-for-the-9-hours",
      new Date(Date.now() + 9 * 60 * 60 * 1000)
    );

    // Get attendance data
    let attendance = await Attendance.findById(attendanceId);

    if (!attendance?.checkOut) {
      // Get Employee data
      const employee = await Employee.findById(employeeId);

      // Send reminder email
       await sendEmail({
        to: employee.email,
        subject: "Attendance Check-Out Reminder",
        body: `<div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; padding: 20px;">
              <h2>Hi ${employee.firstName},</h2>

              <p style="font-size: 16px;">
              You have checked in to the ${employee.department} department today.
              </p>

              <p style="font-size: 18px; font-weight: bold; color: #007bff; margin: 8px 0;">
              Check-in time: ${new Date(employee.checkInTime).toLocaleTimeString()}
              </p>

             <p style="font-size: 16px;">
              Please make sure to check out within one hour.
             </p>

             <p style="font-size: 16px;">
             If you have any questions, please contact your administrator.
             </p>

            <p style="font-size: 16px;">
             Best Regards,<br />
             HR Team
            </p>
          </div>`
});


      // After 10 hours, mark attendance as checked out with status "LATE"
      await step.sleepUntil(
        "wait-for-the-1-hour",
        new Date(Date.now() + 1 * 60 * 60 * 1000)
      );

      attendance = await Attendance.findById(attendanceId);

      if (attendance && !attendance.checkOut) {
        attendance.checkOut = new Date(
          new Date(attendance.checkIn).getTime() + 4 * 60 * 60 * 1000
        );
        attendance.WorkingHours = 4;
        attendance.dayType = "Half Day";
        attendance.status = "LATE";
        await attendance.save();
      }
    }
  }
);

// Leave application reminder within 24 hours
const leaveApplicationRemainder = inngest.createFunction(
  {
    id: "leave-application-reminder",
    event: "leave/pending",
  },
  async ({ event, step }) => {
    const { leaveApplicationId } = event.data;

    // Wait for 24 hours
    await step.sleepUntil(
      "wait-for-24-hours",
      new Date(Date.now() + 24 * 60 * 60 * 1000)
    );

    const leaveApplication = await LeaveApplication.findById(
      leaveApplicationId
    );

    if (leaveApplication?.status === "PENDING") {
      const employee = await Employee.findById(
        leaveApplication.employeeId
      );

      // Send reminder email to admin to take action on leave application
      await sendEmail({
        to:process.env.ADMIN_EMAIL,
        subject:`Leave Applicatiion Reminder`,
        body:``
      })
    }
  }
);

// Cron: check attendance at 11:30 AM IST (6:00 UTC) and email absent employee
const attendanceReminderCron = inngest.createFunction(
  {
    id: "attendance-reminder-cron",
    cron: "0 0 6 * * *",
  },
  async ({ step }) => {
    // Step 1: Get today's date range (IST)
    const today = await step.run("get-today-date", () => {
      const startUTC = new Date(
        new Date().toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        }) + "T00:00:00+05:30"
      );

      const endUTC = new Date(
        startUTC.getTime() + 24 * 60 * 60 * 1000
      );
      
        return {
        startUTC: startUTC.toISOString(),
        endUTC: endUTC.toISOString(),
      };
    });

    // Step 2: Get all active, non-deleted employees
       const activeEmployees = await step.run(
        "get-active-employees",
        async () => {
            const employees = await Employee.find({
                isDeleted: false,
                employmentStatus: "ACTIVE",
            }).lean();
            return employees.map((e) => ({_id: e._id.toString(),
                firstName: e.firstName,lastName: e.lastName,
                email: e.email,
                department: e.department,
            }));
        });

        // Step 3: Get employee IDs on approved leave today
            const onLeaveIds = await step.run("get-on-leave-ids", async () => {
            const leaves = await LeaveApplication.find({status: "APPROVED",
                startDate: { $lte: new Date(today.endUTC) },
                endDate: { $gte: new Date(today.startUTC) },
            }).lean();
            
            return leaves.map((l) => l.employeeId.toString());
        });
        // Step 4: Get employee IDs who already checked in today
           const checkedInIds = await Step.run("get-checked-in-ids",
            async () => {
                const attendances = await Attendance.find({
                    date: {
                        $gte: new Date(today.startUTC),
                        $lt: new Date(today.endUTC),
                    },
                }).lean()
                return attendances.map((a) => a.employeeId.toString());
            })
            // Step 5: Filter absent employees (not on leave & not checked in)
               const absentEmployees = activeEmployees.filter(
                (emp) =>!onLeaveIds.includes(emp._id) &&!checkedInIds.includes(emp._id));

                // Step 6: Send reminder emails
                   if (absentEmployees.length > 0) {
                    const emailPromises = absentEmployees.map(async (emp) => {
                        const emailPromises = absentEmployees.map((emp)=>{
                             // Send email
                             sendEmail({
                              to: emp.email,
                              subject: "Attendance Reminder — Please Mark Your Attendance",
                              body: `<div style="font-family: Arial, sans-serif;">
                              <h2>Hi ${emp.firstName},</h2>

                              <p style="font-size: 16px;">
                              We noticed you haven't marked your attendance yet today.
                              </p>

                              <p style="font-size: 16px;">
                              The deadline was 9:30 AM, and your attendance is still missing.
                             </p>

                             <p style="font-size: 16px;">
                              Please check in as soon as possible or contact your admin
                              if you're facing any issues.
                             </p>

                              <br />

                              <p style="font-size: 14px; color: #666;">
                             Department: ${emp.department}
                            </p>

                            <br />

                           <p style="font-size: 16px;">
                          Best Regards,<br />
                          <strong>QuickEMS</strong>
                          </p>
                           </div>`
                          });

                        })
                       
                        
                    });
                    }
                    
                    return {
                        totalActive: activeEmployees.length,
                        onLeave: onLeaveIds.length,
                        checkedIn: checkedInIds.length,
                        absent: absentEmployees.length
                    };
            }
        );

// Create an empty array where we'll export Inngest functions
export const functions = [
  autoCheckOut,
  leaveApplicationRemainder,
  attendanceReminderCron,
];