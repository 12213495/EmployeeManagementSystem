
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Loading from "../components/Loading";
import {
  PalmtreeIcon,
  PlusIcon,
  ThermometerIcon,
  UmbrellaIcon,
} from "lucide-react";
import LeaveHistory from "../components/leave/LeaveHistory";
import ApplyLeaveModal from "../components/leave/ApplyLeaveModal";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const Leave = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  const isAdmin =
    user?.role === "ADMIN" || user?.role_type === "ADMIN";

  const fetchLeaves = useCallback(async () => {
  try {
    setLoading(true);

    const res = await api.get("/leave");

    setLeaves(res.data.data || []);

    if (res.data.employee?.isDeleted) {
      setIsDeleted(true);
    }
  } catch (error) {
    console.error(
      "Fetch leave applications error:",
      error.response?.data || error.message
    );

    toast.error(
      error.response?.data?.error || "Failed to fetch leave applications"
    );
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  if (loading) return <Loading />;

  const approvedLeaves = leaves.filter(
    (leave) => leave.status === "APPROVED"
  );

  const sickCount = approvedLeaves.filter(
    (leave) => leave.type === "SICK"
  ).length;

  const casualCount = approvedLeaves.filter(
    (leave) => leave.type === "CASUAL"
  ).length;

  const annualCount = approvedLeaves.filter(
    (leave) => leave.type === "ANNUAL"
  ).length;

  const leaveStats = [
    { label: "Sick Leave", value: sickCount, icon: ThermometerIcon },
    { label: "Casual Leave", value: casualCount, icon: UmbrellaIcon },
    { label: "Annual Leave", value: annualCount, icon: PalmtreeIcon },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Leave Management
          </h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? "Manage leave applications"
              : "Your leave history and requests"}
          </p>
        </div>

        {!isAdmin && !isDeleted && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-primary flex w-full items-center justify-center gap-2 sm:w-auto"
          >
            <PlusIcon className="h-4 w-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {leaveStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="card card-hover group relative flex items-center gap-4 overflow-hidden p-5 transition-shadow duration-200 hover:shadow-md sm:p-6"
              >
                <div className="absolute bottom-0 left-0 top-0 w-1 rounded-r-full bg-slate-400/70 transition-colors duration-200 group-hover:bg-indigo-500" />

                <div className="rounded-lg bg-slate-100 p-3 transition-colors duration-200 group-hover:bg-indigo-50">
                  <Icon className="h-5 w-5 text-slate-600 transition-colors duration-200 group-hover:text-indigo-600" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {stat.value}{" "}
                    <span className="text-sm font-normal text-slate-400">
                      taken
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <LeaveHistory
        leaves={leaves}
        isAdmin={isAdmin}
        onUpdate={fetchLeaves}
      />

      <ApplyLeaveModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={fetchLeaves}
      />
    </div>
  );
};

export default Leave;
