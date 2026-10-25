import Employee from "../modals/Employee.js";
import User from "../modals/User.js";
import bcrypt from "bcrypt";

// Get employees
// GET /api/employees
export const getEmployees = async (req, res) => {
  try {
    const { department } = req.query;
    const where = {};

    if (department) {
      where.department = department;
    }

    const employees = await Employee.find(where)
      .populate("userId", "email role")
      .sort({ createdAt: -1 })
      .lean();

    const result = employees.map((emp) => ({
      ...emp,
      id: emp._id.toString(),
      user: emp.userId
        ? {
            email: emp.userId.email,
            role: emp.userId.role,
          }
        : null,
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get employees error:", error);

    return res.status(500).json({
      error: "Failed to fetch employees",
    });
  }
};

// Create employee
// POST /api/employees
export const createEmployee = async (req, res) => {
    try {
        const {
            firstName, lastName, email, phone, position,
            department, basicSalary, allowances, deductions, joinDate,password, role, bio
        } = req.body;
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({email,password: hashed,role: role || "EMPLOYEE",

        });

        const employee = await Employee.create({
            userId: user._id,
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            joinDate: new Date(joinDate),
            bio: bio || "",
        });

        return res.status(201).json({ success: true, employee });
    } catch(error){
        if (error.code === 11000) {
            return res.status(400).json({ error: "Email already exists" });
        }
        console.error("Create employee error:", error);
        return res.status(500).json({ error: "Failed to create employee" });

    }

};

// Update employee
// PUT /api/employees/:id

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      firstName,
      lastName,
      email,
      phone,
      position,
      department,
      basicSalary,
      allowances,
      deductions,
      password,
      role,
      bio,
      employeeStatus,
    } = req.body;

    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    employee.firstName = firstName ?? employee.firstName;
    employee.lastName = lastName ?? employee.lastName;
    employee.email = email ?? employee.email;
    employee.phone = phone ?? employee.phone;
    employee.position = position ?? employee.position;
    employee.department = department || employee.department;
    employee.basicSalary =
      basicSalary !== undefined ? Number(basicSalary) : employee.basicSalary;
    employee.allowances =
      allowances !== undefined ? Number(allowances) : employee.allowances;
    employee.deductions =
      deductions !== undefined ? Number(deductions) : employee.deductions;
    employee.employmentStatus =
      employeeStatus || employee.employmentStatus;
    employee.bio = bio ?? employee.bio;

    await employee.save();

    const userUpdate = {};

    if (email) userUpdate.email = email;
    if (role) userUpdate.role = role;
    if (password) {
      userUpdate.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(userUpdate).length > 0) {
      await User.findByIdAndUpdate(employee.userId, userUpdate);
    }

    return res.status(200).json({ success: true, employee });
  } catch (error) {
    console.error("Update employee error:", error);

    if (error.code === 11000) {
      return res.status(400).json({ error: "Email already exists" });
    }

    return res.status(500).json({
      error: error.message || "Failed to update employee",
    });
  }
};


// Delete employee
// DELETE /api/employees/:id
export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    employee.isDeleted = true;
    employee.employmentStatus = "INACTIVE";

    await employee.save();

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Delete employee error:", error);

    return res.status(500).json({
      error: "Failed to delete employee",
    });
  }
};