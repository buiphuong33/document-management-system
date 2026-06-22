import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    important: 0,
    public: 0,
    shared: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchDocuments();
    fetchRecentActivity();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents", {
        params: { type: "all", limit: 10 },
      });
      const allDocs = response.data.data.documents || [];
      setDocuments(allDocs);

      // Tính thống kê
      setStats({
        total: allDocs.length,
        important: allDocs.filter((d) => d.is_important).length,
        public: allDocs.filter((d) => d.is_public).length,
        shared: 0, // Sẽ tính sau khi có API share
      });
    } catch (error) {
      console.error("Lỗi lấy documents:", error);
      // Nếu lỗi 401, chuyển về login
      if (error.response?.status === 401) {
        logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    // Giả lập dữ liệu (sau này thay bằng API thật)
    setRecentActivity([
      {
        id: 1,
        action: "Upload",
        document: "Báo cáo tháng 6",
        time: "2 phút trước",
      },
      {
        id: 2,
        action: "Chia sẻ",
        document: "Kế hoạch 2024",
        time: "15 phút trước",
      },
      {
        id: 3,
        action: "Xem",
        document: "Hướng dẫn sử dụng",
        time: "1 giờ trước",
      },
    ]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa tài liệu này?")) return;

    try {
      await axios.delete(`/documents/${id}`);
      fetchDocuments(); // Refresh danh sách
    } catch (error) {
      alert("Lỗi xóa tài liệu");
    }
  };

  const handleToggleImportant = async (id) => {
    try {
      await axios.patch(`/documents/${id}/important`);
      fetchDocuments(); // Refresh danh sách
    } catch (error) {
      alert("Lỗi cập nhật");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc muốn đăng xuất?")) {
      logout();
      navigate("/login");
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header với thông tin user và nút logout */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Chào mừng, {user?.full_name || "User"}!
          </h1>
          <p className="text-gray-600 text-sm">
            <span
              className={`px-2 py-1 rounded text-xs ${
                user?.role === "SYSTEM_ADMIN"
                  ? "bg-purple-100 text-purple-700"
                  : user?.role === "UNIT_ADMIN"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {user?.role === "SYSTEM_ADMIN"
                ? "👑 Quản trị hệ thống"
                : user?.role === "UNIT_ADMIN"
                  ? "📋 Quản trị đơn vị"
                  : "👤 Người dùng"}
            </span>
            <span className="ml-3">📧 {user?.email}</span>
            <span className="ml-3">
              🏢 Đơn vị: {user?.unit?.name || "Chưa có"}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/upload"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <span>➕</span> Upload
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-2"
          >
            <span>🚪</span> Đăng xuất
          </button>
        </div>
      </div>

      {/* Thống kê - 4 cột */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div
          className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
          onClick={() => navigate("/documents")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tổng tài liệu</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </div>
            <div className="text-3xl">📄</div>
          </div>
        </div>
        <div
          className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
          onClick={() => navigate("/documents?important=true")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Quan trọng</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.important}
              </p>
            </div>
            <div className="text-3xl">⭐</div>
          </div>
        </div>
        <div
          className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
          onClick={() => navigate("/documents?type=public")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Công khai</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.public}
              </p>
            </div>
            <div className="text-3xl">🌐</div>
          </div>
        </div>
        <div
          className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
          onClick={() => navigate("/documents?type=shared")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Được chia sẻ</p>
              <p className="text-2xl font-bold text-purple-600">
                {stats.shared}
              </p>
            </div>
            <div className="text-3xl">🔗</div>
          </div>
        </div>
      </div>

      {/* 2 cột: Tài liệu gần đây + Hoạt động gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tài liệu gần đây */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">
              📂 Tài liệu gần đây
            </h2>
            <Link
              to="/documents"
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Xem tất cả →
            </Link>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Chưa có tài liệu nào</p>
                <Link
                  to="/upload"
                  className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block"
                >
                  Upload tài liệu đầu tiên →
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {documents.slice(0, 5).map((doc) => (
                  <li
                    key={doc.id}
                    className="py-3 flex items-center justify-between hover:bg-gray-50 px-3 rounded-lg transition"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">
                          {doc.file_extension === "pdf"
                            ? "📄"
                            : doc.file_extension === "docx"
                              ? "📝"
                              : doc.file_extension === "xlsx"
                                ? "📊"
                                : doc.file_extension === "jpg" ||
                                    doc.file_extension === "png"
                                  ? "🖼️"
                                  : "📁"}
                        </span>
                        <Link
                          to={`/documents/${doc.id}`}
                          className="font-medium text-gray-900 hover:text-blue-600"
                        >
                          {doc.title}
                        </Link>
                        {doc.is_important && (
                          <span className="text-yellow-500">⭐</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-3 mt-1">
                        <span>{doc.file_name}</span>
                        <span>•</span>
                        <span>{formatFileSize(doc.file_size)}</span>
                        <span>•</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-xs ${
                            doc.is_public
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {doc.is_public ? "🌐 Công khai" : "🔒 Cá nhân"}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleToggleImportant(doc.id)}
                        className="p-1.5 hover:bg-yellow-50 rounded transition"
                        title={
                          doc.is_important
                            ? "Bỏ đánh dấu"
                            : "Đánh dấu quan trọng"
                        }
                      >
                        <span
                          className={
                            doc.is_important
                              ? "text-yellow-500"
                              : "text-gray-400"
                          }
                        >
                          ⭐
                        </span>
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 hover:bg-red-50 rounded transition text-gray-400 hover:text-red-600"
                        title="Xóa"
                      >
                        🗑️
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Hoạt động gần đây */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              🔔 Hoạt động gần đây
            </h2>
          </div>
          <div className="p-6">
            {recentActivity.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Chưa có hoạt động
              </p>
            ) : (
              <ul className="space-y-4">
                {recentActivity.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm">
                      {activity.action === "Upload" && "📤"}
                      {activity.action === "Chia sẻ" && "🔗"}
                      {activity.action === "Xem" && "👁️"}
                      {activity.action === "Sửa" && "✏️"}
                    </div>
                    <div>
                      <p className="text-sm text-gray-800">
                        <span className="font-medium">{activity.action}</span>{" "}
                        {activity.document}
                      </p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions - Hành động nhanh */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/upload"
          className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition text-center hover:bg-blue-50 group"
        >
          <div className="text-3xl mb-2 group-hover:scale-110 transition">
            📤
          </div>
          <p className="font-medium text-gray-700">Upload tài liệu</p>
        </Link>
        <Link
          to="/documents"
          className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition text-center hover:bg-blue-50 group"
        >
          <div className="text-3xl mb-2 group-hover:scale-110 transition">
            📂
          </div>
          <p className="font-medium text-gray-700">Xem tài liệu</p>
        </Link>
        <Link
          to="/documents?important=true"
          className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition text-center hover:bg-yellow-50 group"
        >
          <div className="text-3xl mb-2 group-hover:scale-110 transition">
            ⭐
          </div>
          <p className="font-medium text-gray-700">Tài liệu quan trọng</p>
        </Link>
        <Link
          to="/profile"
          className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition text-center hover:bg-blue-50 group"
        >
          <div className="text-3xl mb-2 group-hover:scale-110 transition">
            👤
          </div>
          <p className="font-medium text-gray-700">Hồ sơ của tôi</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
