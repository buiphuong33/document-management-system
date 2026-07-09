import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";
import Layout from "../components/layout/Layout";
import UploadModal from "../components/documents/UploadModal"; //

// ==================== SVG ICONS ĐƠN SẮC ====================
const Icons = {
  // File icons
  File: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),

  Star: () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  ),

  StarFilled: () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  ),

  Trash: () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  ),

  Eye: () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ),

  Globe: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),

  Share: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
      />
    </svg>
  ),

  Upload: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  ),

  Clock: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),

  // Extra
  MoreVertical: () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
      />
    </svg>
  ),
};

const Dashboard = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    important: 0,
    public: 0,
    shared: 0,
  });

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents", {
        params: { type: "all", limit: 10 },
      });
      const allDocs = response.data.data.documents || [];
      setDocuments(allDocs);

      setStats({
        total: allDocs.length,
        important: allDocs.filter((d) => d.is_important).length,
        public: allDocs.filter((d) => d.is_public).length,
        shared: 0,
      });
    } catch (error) {
      console.error("Lỗi lấy documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa tài liệu này?")) return;
    try {
      await axios.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      alert("Lỗi xóa tài liệu");
    }
  };

  const handleToggleImportant = async (id) => {
    try {
      await axios.patch(`/documents/${id}/important`);
      fetchDocuments();
    } catch (error) {
      alert("Lỗi cập nhật");
    }
  };

  const formatFileSize = (bytes) => {
    // ===== XỬ LÝ FOLDER =====
    if (bytes === null || bytes === undefined || bytes === 0) {
      return "—"; // Hoặc "Folder" tùy thích
    }

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (extension) => {
    const icons = {
      pdf: "📄",
      docx: "📝",
      xlsx: "📊",
      jpg: "🖼️",
      png: "🖼️",
      pptx: "📑",
      txt: "📃",
    };
    return icons[extension] || "📁";
  };

  const handleUploadSuccess = () => {
    fetchDocuments(); // Refresh danh sách sau khi upload
  };

  return (
    <Layout>
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.full_name || "User"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Dưới đây là tổng quan về tài liệu của bạn
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Tổng tài liệu",
            value: stats.total,
            icon: Icons.File,
            color: "blue",
          },
          {
            label: "Quan trọng",
            value: stats.important,
            icon: Icons.Star,
            color: "yellow",
          },
          {
            label: "Công khai",
            value: stats.public,
            icon: Icons.Globe,
            color: "green",
          },
          {
            label: "Được chia sẻ",
            value: stats.shared,
            icon: Icons.Share,
            color: "purple",
          },
        ].map((stat, index) => {
          const Icon = stat.icon;
          const colors = {
            blue: "bg-blue-50 text-blue-600",
            yellow: "bg-yellow-50 text-yellow-600",
            green: "bg-green-50 text-green-600",
            purple: "bg-purple-50 text-purple-600",
          };
          return (
            <div
              key={index}
              className="bg-white p-6 rounded-lg border border-gray-200"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg ${colors[stat.color]} flex items-center justify-center`}
                >
                  <Icon />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Documents */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Tài liệu gần đây
          </h2>
          <Link
            to="/documents"
            className="text-sm text-orange-600 hover:text-orange-800"
          >
            Xem tất cả →
          </Link>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Chưa có tài liệu nào</p>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="text-orange-600 hover:text-orange-800 text-sm mt-2 inline-block"
              >
                Upload tài liệu đầu tiên →
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {documents.slice(0, 5).map((doc) => (
                <li
                  key={doc.id}
                  className="py-3 flex items-center justify-between hover:bg-gray-50 px-2 rounded-lg transition group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {getFileIcon(doc.file_extension)}
                    </span>
                    <div>
                      <Link
                        to={`/documents/${doc.id}`}
                        className="font-medium text-gray-900 hover:text-orange-600"
                      >
                        {doc.title}
                      </Link>
                      {/* Hiển thị thông tin file/folder */}
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                        {/* ===== HIỂN THỊ DUNG LƯỢNG ===== */}
                        {doc.is_folder ? (
                          <span className="text-gray-400">Folder</span>
                        ) : (
                          <span>{formatFileSize(doc.file_size)}</span>
                        )}

                        {doc.is_important && (
                          <span className="text-yellow-500">⭐</span>
                        )}

                        <span
                          className={`px-2 py-0.5 rounded text-xs ${
                            doc.is_public
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {doc.is_public ? "Public" : "Private"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ===== HÀNH ĐỘNG - ICON ĐƠN SẮC ===== */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {/* Xem */}
                    <Link
                      to={`/documents/${doc.id}`}
                      className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
                      title="Xem chi tiết"
                    >
                      <Icons.Eye />
                    </Link>

                    {/* Đánh dấu quan trọng */}
                    <button
                      onClick={() => handleToggleImportant(doc.id)}
                      className={`p-1.5 rounded hover:bg-gray-100 transition ${
                        doc.is_important
                          ? "text-yellow-500"
                          : "text-gray-400 hover:text-gray-700"
                      }`}
                      title={
                        doc.is_important
                          ? "Bỏ đánh dấu quan trọng"
                          : "Đánh dấu quan trọng"
                      }
                    >
                      {doc.is_important ? <Icons.StarFilled /> : <Icons.Star />}
                    </button>

                    {/* Xóa */}
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1.5 rounded hover:bg-red-50 transition text-gray-400 hover:text-red-500"
                      title="Xóa tài liệu"
                    >
                      <Icons.Trash />
                    </button>

                    {/* Menu (tùy chọn) */}
                    <button
                      className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
                      title="Thêm"
                    >
                      <Icons.MoreVertical />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </Layout>
  );
};

export default Dashboard;
