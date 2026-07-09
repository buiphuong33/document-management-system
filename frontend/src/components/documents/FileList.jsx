import React from "react";

// ===== SVG ICONS =====
const Icons = {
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
        strokeWidth={1.5}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  ),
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
        strokeWidth={1.5}
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
      />
    </svg>
  ),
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

const FileList = ({
  items,
  onToggleImportant,
  onDelete,
  onShare,
  onDoubleClick,
}) => {
  const formatFileSize = (bytes) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const openFile = (item) => {
    if (item.is_folder) {
      onDoubleClick?.(item);
      return;
    }
    const baseUrl = "http://localhost:3000";
    const fileUrl = item.file_path ? `${baseUrl}${item.file_path}` : "";
    if (fileUrl) {
      window.open(fileUrl, "_blank");
    }
  };

  const handleDownload = (e, item) => {
    e.stopPropagation();
    if (item.is_folder) {
      alert("Không thể tải xuống folder");
      return;
    }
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
  };

  const handleShare = (e, id) => {
    e.stopPropagation();
    onShare?.(id);
  };

  const handleToggleImportant = (e, id) => {
    e.stopPropagation();
    onToggleImportant?.(id);
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    onDelete?.(id);
  };

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-6xl mb-4">📂</div>
        <p className="text-gray-500">Không có tài liệu nào</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tên
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Dung lượng
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Ngày tạo
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Loại
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Hành động
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50 transition group">
              <td className="px-4 py-3">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => openFile(item)}
                >
                  <span className="text-xl">
                    {item.type === "folder" ? "📁" : "📄"}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-gray-900 hover:text-blue-600">
                      {item.title || item.file_name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {item.file_name}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {item.file_size ? formatFileSize(item.file_size) : "--"}
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString("vi-VN")
                  : "--"}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    item.is_public
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.is_public ? "Public" : "Private"}
                </span>
              </td>
              <td className="px-4 py-3">
                {/* ===== HÀNH ĐỘNG - CHỈ HIỂN KHI HOVER ===== */}
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {/* Xem - Cho cả file và folder */}
                  <button
                    onClick={() => openFile(item)}
                    className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
                    title={item.is_folder ? "Mở folder" : "Xem chi tiết"}
                  >
                    <Icons.Eye />
                  </button>

                  {/* Download - Chỉ cho file */}
                  {!item.is_folder && (
                    <button
                      onClick={(e) => handleDownload(e, item)}
                      className="p-1.5 rounded hover:bg-blue-50 transition text-gray-400 hover:text-blue-600"
                      title="Tải xuống"
                    >
                      <Icons.Download />
                    </button>
                  )}

                  {/* Chia sẻ - Cho cả file và folder */}
                  <button
                    onClick={(e) => handleShare(e, item.id)}
                    className="p-1.5 rounded hover:bg-green-50 transition text-gray-400 hover:text-green-600"
                    title="Chia sẻ"
                  >
                    <Icons.Share />
                  </button>

                  {/* Đánh dấu quan trọng - Chỉ cho file */}
                  {!item.is_folder && (
                    <button
                      onClick={(e) => handleToggleImportant(e, item.id)}
                      className={`p-1.5 rounded hover:bg-gray-100 transition ${
                        item.is_important
                          ? "text-yellow-500"
                          : "text-gray-400 hover:text-yellow-500"
                      }`}
                      title={
                        item.is_important
                          ? "Bỏ đánh dấu quan trọng"
                          : "Đánh dấu quan trọng"
                      }
                    >
                      {item.is_important ? (
                        <Icons.StarFilled />
                      ) : (
                        <Icons.Star />
                      )}
                    </button>
                  )}

                  {/* Xóa - Cho cả file và folder */}
                  <button
                    onClick={(e) => handleDelete(e, item.id)}
                    className="p-1.5 rounded hover:bg-red-50 transition text-gray-400 hover:text-red-500"
                    title="Xóa"
                  >
                    <Icons.Trash />
                  </button>

                  {/* Menu 3 chấm */}
                  <button
                    className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
                    title="Thêm"
                  >
                    <Icons.MoreVertical />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;
