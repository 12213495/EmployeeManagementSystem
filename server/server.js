import dns from "node:dns";
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import authRouter from "./routes/authRoutes.js";
import employeesRouter from "./routes/employeeRoutes.js";
import profileRouter from "./routes/profileRoutes.js";
import attendanceRouter from "./routes/attendanceRoutes.js";
import leaveRouter from "./routes/leaveRouter.js";
import dashboardRouter from "./routes/dashboardRouter.js";
import payslipRouter from "./routes/payslipsRoutes.js";
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {res.send("Server is running")});
app.use("/api/auth/",authRouter)
app.use("/api/employees/",employeesRouter)
app.use("/api/profile/",profileRouter)
app.use("/api/attendance/",attendanceRouter)
app.use("/api/leave/",leaveRouter)
app.use("/api/payslips/", payslipRouter)
app.use("/api/dashboard/",dashboardRouter)
app.use("/api/inngest", serve({ client: inngest, functions }));

// Connect Database and Start Server
try {
  await connectDB();
  if (!process.env.VERCEL) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  }
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}

export default app;