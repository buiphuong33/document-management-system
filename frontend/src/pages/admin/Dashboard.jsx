import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link } from "react-router-dom";
import axios from "../../api/axios";
import Layout from "../../components/layout/Layout";

// SVG Icons
const Icons = {
  Users: () => (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ),
  Units: () => (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  ),
  Documents: () => (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  Storage: () => (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
      />
    </svg>
  ),
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalUnits: 0,
    totalDocuments: 0,
    totalStorage: 0,
    usersByRole: [],
    usersByUnit: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/admin/dashboard/stats");
      setStats(response.data.data);
    } catch (error) {
      console.error("Lỗi lấy thống kê:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatStorage = (bytes) => {
    if (!bytes) return "0 MB";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getRoleLabel = (role) => {
    const labels = {
      SYSTEM_ADMIN: "System admin",
      UNIT_ADMIN: "Unit admin",
      USER: "User",
    };
    return labels[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      SYSTEM_ADMIN: "bg-purple-100 text-purple-700",
      UNIT_ADMIN: "bg-blue-100 text-blue-700",
      USER: "bg-gray-100 text-gray-700",
    };
    return colors[role] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Chào mừng Admin!</h1>
          <p className="text-gray-500 text-sm">
            {user?.full_name} • {user?.email}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tổng người dùng</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                <Icons.Users />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tổng đơn vị</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalUnits}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                <Icons.Units />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tổng tài liệu</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalDocuments}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center text-yellow-600">
                <Icons.Documents />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Dung lượng đã dùng</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatStorage(stats.totalStorage)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                <Icons.Storage />
              </div>
            </div>
          </div>
        </div>

        {/* Charts - Users by Role */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Phân bố theo vai trò
            </h2>
            <div className="space-y-3">
              {stats.usersByRole?.length > 0 ? (
                stats.usersByRole.map((item) => {
                  const percentage =
                    stats.totalUsers > 0
                      ? Math.round((item.count / stats.totalUsers) * 100)
                      : 0;
                  return (
                    <div key={item.role}>
                      <div className="flex justify-between text-sm">
                        <span
                          className={`px-2 py-0.5 rounded ${getRoleColor(item.role)}`}
                        >
                          {getRoleLabel(item.role)}
                        </span>
                        <span className="font-medium">
                          {item.count} ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-1">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.role === "SYSTEM_ADMIN"
                              ? "bg-purple-500"
                              : item.role === "UNIT_ADMIN"
                                ? "bg-blue-500"
                                : "bg-gray-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-sm">Chưa có dữ liệu</p>
              )}
            </div>
          </div>

          {/* Users by Unit */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Phân bố theo đơn vị
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {stats.usersByUnit?.length > 0 ? (
                stats.usersByUnit.map((item) => (
                  <div
                    key={item.unit_id}
                    className="flex justify-between items-center py-1 border-b border-gray-100"
                  >
                    <span className="text-sm text-gray-700">
                      {item.unit?.name || `Đơn vị #${item.unit_id}`}
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {item.count} người
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">Chưa có dữ liệu</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/admin/users"
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition text-center hover:bg-blue-50"
          >
            <div className="text-3xl mb-2">👤</div>
            <p className="text-sm font-medium text-gray-700">Quản lý user</p>
          </Link>
          <Link
            to="/admin/units"
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition text-center hover:bg-green-50"
          >
            <div className="text-3xl mb-2">🏢</div>
            <p className="text-sm font-medium text-gray-700">Quản lý đơn vị</p>
          </Link>
          <Link
            to="/documents"
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition text-center hover:bg-yellow-50"
          >
            <div className="text-3xl mb-2">📄</div>
            <p className="text-sm font-medium text-gray-700">Xem tài liệu</p>
          </Link>
          <Link
            to="/dashboard"
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition text-center hover:bg-purple-50"
          >
            <div className="text-3xl mb-2">📊</div>
            <p className="text-sm font-medium text-gray-700">Tổng quan</p>
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
