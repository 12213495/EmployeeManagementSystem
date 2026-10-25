
import React from "react";
import { Trash2Icon, PencilIcon } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const EmployeeCard = ({ employee, onDelete, onEdit }) => {
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/employees/${employee.id}`);

      toast.success("Employee deleted successfully");

      if (onDelete) {
        await onDelete();
      }
    } catch (error) {
      console.error("Failed to delete employee:", error);
      toast.error(
        error.response?.data?.error || "Failed to delete employee"
      );
    }
  };

  return (
    <div className="group relative card card-hover overflow-hidden">
      {/* Employee Avatar */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-50">
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-100 to-slate-100 flex items-center justify-center shadow-sm">
            <span className="text-2xl font-semibold text-indigo-500">
              {employee.firstName?.[0] || ""}
              {employee.lastName?.[0] || ""}
            </span>
          </div>
        </div>
      </div>

      {/* Department Badge */}
      <div className="absolute top-3 left-3 flex gap-2">
        <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-slate-600 rounded-lg shadow-sm">
          {employee.department || "Remote"}
        </span>

        {employee.isDeleted && (
          <span className="bg-rose-500/90 font-medium text-white px-2.5 py-1 text-xs rounded-lg">
            DELETED
          </span>
        )}
      </div>

      {/* Edit and Delete Actions */}
      {!employee.isDeleted && (
        <div className="absolute inset-0 flex items-end justify-center gap-3 pb-24 bg-gradient-to-t from-indigo-700/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={() => onEdit?.(employee)}
            aria-label="Edit employee"
            className="p-2.5 bg-white/95 backdrop-blur-sm text-slate-700 hover:text-indigo-600 rounded-xl shadow-lg transition-all hover:scale-105"
          >
            <PencilIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            aria-label="Delete employee"
            className="p-2.5 bg-white/95 backdrop-blur-sm text-slate-700 hover:text-rose-600 rounded-xl shadow-lg transition-all hover:scale-105"
          >
            <Trash2Icon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Employee Information */}
      <div className="p-5">
        <h3 className="text-base font-semibold text-slate-800">
          {employee.firstName} {employee.lastName}
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          {employee.position || "No position assigned"}
        </p>
      </div>
    </div>
  );
};

export default EmployeeCard;
