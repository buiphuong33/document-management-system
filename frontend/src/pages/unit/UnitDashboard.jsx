import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "../../api/axios";
import Layout from "../../components/layout/Layout";

const UnitDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    totalUnits: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/unit-admin/users");
      setUsers(response.data.data || []);
      setStats({
        total: response.data.data?.length || 0,
        totalUnits: 1,
      });
    } catch (error) {
      console.error("Lỗi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Chào mừng, {user?.full_name}!
          </h1>
          <p className="text-gray-500 text-sm">
            Quản trị đơn vị • {user?.unit?.name || "Chưa có đơn vị"}
          </p>
        </div>

        {/* Thống kê */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500">Tổng nhân sự</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500">Đơn vị quản lý</p>
            <p className="text-2xl font-bold text-gray-900">
              {stats.totalUnits}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500">Vai trò</p>
            <p className="text-2xl font-bold text-blue-600">Unit Admin</p>
          </div>
        </div>

        {/* Danh sách nhân sự */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Nhân sự trong đơn vị
            </h2>
          </div>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Chưa có nhân sự
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {users.map((u) => (
                <li
                  key={u.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div>
                    <div className="font-medium text-gray-900">
                      {u.full_name}
                    </div>
                    <div className="text-sm text-gray-500">{u.email}</div>
                  </div>
                  <div>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        u.role === "SYSTEM_ADMIN"
                          ? "bg-purple-100 text-purple-700"
                          : u.role === "UNIT_ADMIN"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {u.role === "SYSTEM_ADMIN"
                        ? "Admin"
                        : u.role === "UNIT_ADMIN"
                          ? "Unit Admin"
                          : "User"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default UnitDashboard;
