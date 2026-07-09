import React from "react";
import FileItem from "./FileItem";
import FileThumbnail from "./FileThumbnail";

const formatFileSize = (bytes) => {
  if (!bytes) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const FileGrid = ({
  items,
  onToggleImportant,
  onDelete,
  onShare,
  onDoubleClick,
  loading,
}) => {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-6xl mb-4">📂</div>
        <p className="text-gray-500">Không có tài liệu nào</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="group relative bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-shadow overflow-hidden"
        >
          {/* ===== THUMBNAIL ===== */}
          <div
            className="w-full aspect-square bg-gray-50 cursor-pointer overflow-hidden"
            onClick={() => {
              if (item.is_folder) {
                onDoubleClick?.(item);
              } else {
                const baseUrl = "http://localhost:3000";
                const fileUrl = item.file_path
                  ? `${baseUrl}${item.file_path}`
                  : "";
                if (fileUrl) window.open(fileUrl, "_blank");
              }
            }}
          >
            {item.is_folder ? (
              <div className="w-full h-full flex items-center justify-center text-6xl bg-blue-50">
                📁
              </div>
            ) : (
              <FileThumbnail file={item} className="w-full h-full" />
            )}
          </div>

          {/* ===== TÊN FILE ===== */}
          <div className="p-2">
            <div className="text-sm font-medium text-gray-800 truncate">
              {item.title || item.file_name}
            </div>
            {!item.is_folder && (
              <div className="text-xs text-gray-400 truncate">
                {formatFileSize(item.file_size)}
              </div>
            )}
          </div>

          {/* ===== HÀNH ĐỘNG (HOVER) - BỎ ĐIỀU KIỆN `{!item.is_folder && (...)}` ===== */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
            <div className="flex items-center gap-0.5 bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Nút Download - Chỉ cho file */}
              {!item.is_folder && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const baseUrl = "http://localhost:3000";
                    const fileUrl = item.file_path
                      ? `${baseUrl}${item.file_path}`
                      : "";
                    if (fileUrl) {
                      const link = document.createElement("a");
                      link.href = fileUrl;
                      link.download = item.file_name || "download";
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }
                  }}
                  className="p-1.5 rounded hover:bg-blue-50 transition text-gray-400 hover:text-blue-600"
                  title="Tải xuống"
                >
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
                </button>
              )}

              {/* ===== NÚT CHIA SẺ - CHO CẢ FILE VÀ FOLDER ===== */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onShare?.(item.id);
                }}
                className="p-1.5 rounded hover:bg-green-50 transition text-gray-400 hover:text-green-600"
                title="Chia sẻ"
              >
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
              </button>

              {/* Nút Đánh dấu quan trọng - Chỉ cho file */}
              {!item.is_folder && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleImportant?.(item.id);
                  }}
                  className={`p-1.5 rounded hover:bg-gray-100 transition ${
                    item.is_important
                      ? "text-yellow-500"
                      : "text-gray-400 hover:text-yellow-500"
                  }`}
                  title={
                    item.is_important ? "Bỏ đánh dấu" : "Đánh dấu quan trọng"
                  }
                >
                  {item.is_important ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  ) : (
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
                  )}
                </button>
              )}

              {/* Nút Xóa - CHO CẢ FILE VÀ FOLDER */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(item.id);
                }}
                className="p-1.5 rounded hover:bg-red-50 transition text-gray-400 hover:text-red-500"
                title="Xóa"
              >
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
              </button>
            </div>
          </div>

          {/* ===== BADGE QUAN TRỌNG ===== */}
          {item.is_important && (
            <div className="absolute top-2 left-2">
              <span className="text-yellow-500 text-sm">⭐</span>
            </div>
          )}

          {/* ===== BADGE LOẠI FILE ===== */}
          {item.is_public && (
            <div className="absolute bottom-2 left-2">
              <span className="px-1.5 py-0.5 text-[10px] bg-green-100 text-green-700 rounded">
                Công khai
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FileGrid;
