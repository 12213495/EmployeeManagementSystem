
import React from "react";
import { getDayTypeDisplay, getWorkingHoursDisplay } from "../../assets/assets";
import { format } from "date-fns";

const AttendanceHistory = ({ history = [] }) => {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="font-semibold text-slate-900">Recent Activity</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Check In</th>
              <th className="px-6 py-4">Check Out</th>
              <th className="px-6 py-4">Working Hours</th>
              <th className="px-6 py-4">Day Type</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  No records found
                </td>
              </tr>
            ) : (
              history.map((record) => {
                const dayType = getDayTypeDisplay(record);
                const checkIn = record.checkin || record.checkIn;
                const checkOut = record.checkOut || record.checkout;

                return (
                  <tr key={record._id || record.id}>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {record.date && !isNaN(new Date(record.date).getTime())
                        ? format(new Date(record.date), "MMM dd, yyyy")
                        : "-"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {checkIn && !isNaN(new Date(checkIn).getTime())
                        ? format(new Date(checkIn), "hh:mm a")
                        : "-"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {checkOut && !isNaN(new Date(checkOut).getTime())
                        ? format(new Date(checkOut), "hh:mm a")
                        : "-"}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-600">
                      {getWorkingHoursDisplay(record)}
                    </td>

                    <td className="px-6 py-4">
                      {dayType?.label ? (
                        <span className={`badge ${dayType.className}`}>
                          {dayType.label}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`badge ${
                          record.status === "PRESENT"
                            ? "badge-success"
                            : record.status === "LATE"
                            ? "badge-warning"
                            : "badge-danger"
                        }`}
                      >
                        {record.status || "-"}
                      </span>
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

export default AttendanceHistory;
