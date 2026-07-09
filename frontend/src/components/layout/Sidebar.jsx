import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import axios from "../../api/axios";

// SVG Icons (đơn sắc, chuyên nghiệp)
const Icons = {
  Dashboard: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  ),
  Documents: () => (
    <svg
      className="w-5 h-5"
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
  Unit: () => (
    <svg
      className="w-5 h-5"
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
        strokeWidth={2}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  ),
  FolderPlus: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 13h6m-3-3v6m-9 3V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
      />
    </svg>
  ),
  Shared: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
      />
    </svg>
  ),
  Important: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  ),
  Users: () => (
    <svg
      className="w-5 h-5"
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
  Trash: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  ),
  Storage: () => (
    <svg
      className="w-5 h-5"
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
  Settings: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  Logout: () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
      />
    </svg>
  ),
};

const Sidebar = ({ onUploadClick, onCreateFolderClick }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  // ===== STATE CHO DUNG LƯỢNG =====
  const [storageInfo, setStorageInfo] = useState({
    quota: 10737418240, // 10GB
    used: 0,
    usedPercent: 0,
  });
  const [loading, setLoading] = useState(true);

  // Menu chính
  const menuItems = [
    { path: "/dashboard", icon: Icons.Dashboard, label: "Home" },
    { path: "/documents", icon: Icons.Documents, label: "Documents" },
    { path: "/shared", icon: Icons.Shared, label: "Shared" },
    {
      path: "/important",
      icon: Icons.Important,
      label: "Important",
    },
    { path: "/trash", icon: Icons.Trash, label: "Trash" },
  ];

  // ===== THÊM MENU ADMIN =====
  if (user?.role === "SYSTEM_ADMIN") {
    menuItems.push(
      { path: "/admin/dashboard", icon: Icons.Dashboard, label: "Dashboard" },
      { path: "/admin/users", icon: Icons.Users, label: "Quản lý user" },
      { path: "/admin/units", icon: Icons.Unit, label: "Quản lý đơn vị" },
    );
  }
  // ===== MENU CHO UNIT_ADMIN =====
  if (user?.role === "UNIT_ADMIN") {
    menuItems.push(
      {
        path: "/unit/dashboard",
        icon: Icons.Dashboard,
        label: "Unit Dashboard",
      },
      { path: "/unit/users", icon: Icons.Users, label: "Nhân sự" },
    );
  }

  // ===== LẤY DỮ LIỆU DUNG LƯỢNG =====
  useEffect(() => {
    const fetchStorageInfo = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/users/storage");
        if (response.data.success) {
          const data = response.data.data;
          setStorageInfo({
            quota: data.quota || 10737418240,
            used: data.used || 0,
            usedPercent: data.usedPercent || 0,
          });
        }
      } catch (error) {
        console.error("❌ Lỗi lấy thông tin dung lượng:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchStorageInfo();
    }
  }, [user]);

  const isActive = (path) => {
    if (path.includes("?")) {
      return location.pathname + location.search === path;
    }
    return location.pathname === path;
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  // ===== FORMAT DUNG LƯỢNG =====
  const formatStorage = (bytes) => {
    if (!bytes || bytes === 0) return "0 MB";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // ===== XÁC ĐỊNH MÀU SẮC CỦA THANH =====
  const getBarColor = (percent) => {
    if (percent >= 90) return "bg-red-500";
    if (percent >= 70) return "bg-yellow-500";
    return "bg-orange-500";
  };

  const usedPercent = storageInfo.usedPercent || 0;

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">DocDocs</h1>
          </div>
        </div>
      </div>

      {/* ===== USER INFO - THÊM BỘ PHẬN ===== */}
      <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold">
            {user?.full_name?.charAt(0) || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.full_name || "User"}
            </p>
            {/* ===== THÊM BỘ PHẬN ===== */}
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-xs text-gray-500 truncate">
                {user?.unit?.name || "Chưa có đơn vị"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== NÚT UPLOAD + FOLDER MỚI ===== */}
      <div className="px-4 py-3 border-b border-gray-200 flex-shrink-0">
        <div className="flex gap-2">
          <button
            onClick={onUploadClick}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-full hover:bg-orange-700 transition shadow-sm hover:shadow font-medium text-sm"
          >
            <Icons.Upload />
            <span>Upload</span>
          </button>
          <button
            onClick={onCreateFolderClick}
            className="flex items-center justify-center w-10 h-10 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition"
            title="Tạo folder mới"
          >
            <Icons.FolderPlus />
          </button>
        </div>
      </div>

      {/* ===== MENU SCROLL ===== */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                active
                  ? "bg-orange-50 text-orange-700 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span className={active ? "text-orange-700" : "text-gray-500"}>
                <Icon />
              </span>
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* ===== PHẦN CỐ ĐỊNH DƯỚI CÙNG ===== */}
      <div className="flex-shrink-0 border-t border-gray-200 p-2 space-y-1">
        {/* Settings */}
        <Link
          to="/profile"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200"
        >
          <span className="text-gray-500">
            <Icons.Settings />
          </span>
          <span className="text-xs">Setting</span>
        </Link>

        {/* ===== STORAGE - DỮ LIỆU THỰC ===== */}
        <div className="px-3 py-1">
          <div className="flex items-center justify-between text-gray-500">
            <div className="flex items-center gap-1.5">
              <Icons.Storage />
              <span className="text-[10px]">
                {loading
                  ? "Đang tải..."
                  : `${formatStorage(storageInfo.used)} of ${formatStorage(storageInfo.quota)} used`}
              </span>
            </div>
            <span className="text-[10px] font-medium text-gray-400">
              {Math.round(usedPercent)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full ${getBarColor(usedPercent)} rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(usedPercent, 100)}%` }}
            />
          </div>
          {/* ===== CẢNH BÁO KHI GẦN HẾT DUNG LƯỢNG ===== */}
          {usedPercent >= 90 && (
            <p className="text-[8px] text-red-500 mt-0.5 text-center font-medium">
              Dung lượng sắp hết!
            </p>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200"
        >
          <span>
            <Icons.Logout />
          </span>
          <span className="text-xs">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
