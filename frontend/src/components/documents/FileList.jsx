import React from "react";
import { Link } from "react-router-dom";

const FileList = ({ items, onToggleImportant, onDelete }) => {
  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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
                <div className="flex items-center gap-3">
                  <span className="text-xl">
                    {item.type === "folder" ? "📁" : "📄"}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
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
                  {item.is_public ? "🌐 Công khai" : "🔒 Cá nhân"}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  {!item.type || item.type !== "folder" ? (
                    <>
                      <Link
                        to={`/documents/${item.id}`}
                        className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
                        title="Xem chi tiết"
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
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </Link>
                      <button
                        onClick={() => onToggleImportant?.(item.id)}
                        className={`p-1.5 rounded hover:bg-gray-100 transition ${
                          item.is_important
                            ? "text-yellow-500"
                            : "text-gray-400 hover:text-yellow-500"
                        }`}
                        title={
                          item.is_important
                            ? "Bỏ đánh dấu"
                            : "Đánh dấu quan trọng"
                        }
                      >
                        {item.is_important ? "⭐" : "☆"}
                      </button>
                    </>
                  ) : null}
                  <button
                    onClick={() => onDelete?.(item.id)}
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;
