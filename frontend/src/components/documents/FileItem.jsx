import React, { useState, useRef, useEffect } from "react";

// ===== SVG ICONS =====
const Icons = {
  Folder: () => (
    <svg
      className="w-16 h-16"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
      />
    </svg>
  ),
  File: ({ extension }) => {
    const getColor = () => {
      const colors = {
        pdf: "text-red-500",
        docx: "text-blue-500",
        xlsx: "text-green-500",
        pptx: "text-orange-500",
        jpg: "text-purple-500",
        png: "text-purple-500",
        txt: "text-gray-500",
        default: "text-gray-400",
      };
      return colors[extension] || colors.default;
    };
    return (
      <svg
        className={`w-16 h-16 ${getColor()}`}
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
    );
  },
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
        strokeWidth={2}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  ),
  StarFilled: () => (
    <svg
      className="w-4 h-4 text-yellow-500"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  ),
  Download: () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  ),
  MoreVertical: () => (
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
        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
      />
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
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  ),
  // ===== THÊM ICON SHARE =====
  Share: () => (
    <svg
      className="w-4 h-4"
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
};

const FileItem = ({
  item,
  onToggleImportant,
  onDelete,
  onDoubleClick,
  onShare, // ← THÊM PROP
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // ===== ĐÓNG MENU KHI CLICK OUTSIDE =====
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getExtension = (filename) => {
    if (!filename) return "";
    return filename.split(".").pop().toLowerCase();
  };

  const isFolder = item.type === "folder";
  const extension = getExtension(item.file_name);

  // ===== XỬ LÝ CLICK VÀO FILE =====
  const handleClick = () => {
    if (isFolder) {
      onDoubleClick?.(item);
    } else {
      const baseUrl = "http://localhost:3000";
      const fileUrl = item.file_path ? `${baseUrl}${item.file_path}` : "";
      if (fileUrl) {
        window.open(fileUrl, "_blank");
      }
    }
  };

  // ===== XỬ LÝ DOWNLOAD =====
  const handleDownload = (e) => {
    e.stopPropagation();
    const baseUrl = "http://localhost:3000";
    const fileUrl = item.file_path ? `${baseUrl}${item.file_path}` : "";
    if (fileUrl) {
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = item.file_name || "download";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setIsMenuOpen(false);
  };

  // ===== XỬ LÝ CHIA SẺ =====
  const handleShare = (e) => {
    e.stopPropagation();
    onShare?.(item.id);
    setIsMenuOpen(false);
  };

  // ===== XỬ LÝ TOGGLE IMPORTANT =====
  const handleToggleImportant = (e) => {
    e.stopPropagation();
    onToggleImportant?.(item.id);
    setIsMenuOpen(false);
  };

  // ===== XỬ LÝ DELETE =====
  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(item.id);
    setIsMenuOpen(false);
  };

  // ===== TOGGLE MENU =====
  const toggleMenu = (e) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div
      className="group relative p-4 rounded-lg hover:bg-gray-50 transition cursor-pointer border border-transparent hover:border-gray-200"
      onClick={handleClick}
      onDoubleClick={() => onDoubleClick?.(item)}
    >
      {/* Icon */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          {isFolder ? <Icons.Folder /> : <Icons.File extension={extension} />}

          {item.is_important && (
            <div className="absolute -top-1 -right-1">
              <Icons.StarFilled />
            </div>
          )}
        </div>

        {/* Name */}
        <div className="mt-2 w-full">
          <div className="text-sm font-medium text-gray-800 truncate max-w-[140px]">
            {item.title || item.file_name}
          </div>
          {!isFolder && (
            <div className="text-xs text-gray-400">
              {item.file_size ? formatFileSize(item.file_size) : "0 Bytes"}
            </div>
          )}
        </div>
      </div>

      {/* ===== NÚT 3 DẤU CHẤM ===== */}
      {!isFolder && (
        <div className="absolute top-2 right-2">
          <button
            onClick={toggleMenu}
            className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
            title="Thêm"
          >
            <Icons.MoreVertical />
          </button>

          {/* ===== DROPDOWN MENU ===== */}
          {isMenuOpen && (
            <div
              ref={menuRef}
              className="absolute top-8 right-0 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
            >
              {/* Download */}
              <button
                onClick={handleDownload}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                <Icons.Download />
                <span>Download</span>
              </button>

              {/* ===== CHIA SẺ ===== */}
              <button
                onClick={handleShare}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                <Icons.Share />
                <span>Chia sẻ</span>
              </button>

              {/* Important */}
              <button
                onClick={handleToggleImportant}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition ${
                  item.is_important
                    ? "text-yellow-600 hover:bg-yellow-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.is_important ? <Icons.StarFilled /> : <Icons.Star />}
                <span>
                  {item.is_important ? "Bỏ đánh dấu" : "Đánh dấu quan trọng"}
                </span>
              </button>

              <div className="border-t border-gray-100 my-1" />

              {/* Delete */}
              <button
                onClick={handleDelete}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
              >
                <Icons.Trash />
                <span>Xóa</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileItem;
