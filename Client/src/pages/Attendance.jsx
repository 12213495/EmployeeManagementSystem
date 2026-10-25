
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Loading from "../components/Loading";
import CheckInButton from "../components/attendance/CheckInButton";
import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceHistory from "../components/attendance/AttendanceHistory";
import api from "../api/axios";

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleted, setIsDeleted] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get("/attendance");
      const json = res.data;

      setHistory(json.data || []);
      setIsDeleted(Boolean(json.employee?.isDeleted));
    } catch (error) {
      console.error(
        "Fetch attendance error:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.error ||
          "Failed to fetch attendance records"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <Loading />;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayRecord = history.find(
    (record) =>
      new Date(record.date).toDateString() === today.toDateString()
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">
          Track your work hours and daily check-ins
        </p>
      </div>

      {isDeleted ? (
        <div className="mb-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          You can no longer clock in or out because your employee records
          have been marked as deleted.
        </div>
      ) : (
        <div className="mb-8">
          <CheckInButton
            todayRecord={todayRecord}
            onAction={fetchData}
          />
        </div>
      )}

      <AttendanceStats history={history} />
      <AttendanceHistory history={history} />
    </div>
  );
};

export default Attendance;
