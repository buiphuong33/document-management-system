import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "../../api/axios";
import Layout from "../../components/layout/Layout";

const UnitUsers = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/unit-admin/users", {
        params: { search },
      });
      setUsers(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách nhân sự:", error);
    } finally {
      setLoading(false);
    }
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

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Nhân sự</h1>
          <p className="text-sm text-gray-500 mt-1">
            Danh sách nhân sự trong đơn vị {user?.unit?.name || ""}
          </p>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm kiếm nhân sự..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-6xl mb-4">👤</div>
            <p className="text-gray-500">Chưa có nhân sự trong đơn vị</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Họ tên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Đơn vị
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Vai trò
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {u.full_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {u.username}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {u.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {u.unit?.name || "N/A"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getRoleColor(u.role)}`}
                      >
                        {getRoleLabel(u.role)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default UnitUsers;
