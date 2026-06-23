import React from "react";

const FilePreviewModal = ({ isOpen, onClose, file }) => {
  if (!isOpen || !file) return null;

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileType = (filename) => {
    if (!filename) return "unknown";
    const ext = filename.split(".").pop().toLowerCase();
    const imageTypes = ["jpg", "jpeg", "png", "gif", "svg", "webp"];
    const pdfTypes = ["pdf"];
    const docTypes = ["doc", "docx"];
    const excelTypes = ["xls", "xlsx", "csv"];
    const textTypes = ["txt", "md", "log"];

    if (imageTypes.includes(ext)) return "image";
    if (pdfTypes.includes(ext)) return "pdf";
    if (docTypes.includes(ext)) return "document";
    if (excelTypes.includes(ext)) return "spreadsheet";
    if (textTypes.includes(ext)) return "text";
    return "other";
  };

  const fileType = getFileType(file.file_name);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-xl">
              📄
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {file.title || file.file_name}
              </h3>
              <p className="text-xs text-gray-500">
                {file.file_name} • {formatFileSize(file.file_size)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {fileType === "image" && (
            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4 min-h-[300px]">
              <img
                src={file.file_path}
                alt={file.title}
                className="max-w-full max-h-[500px] object-contain"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML = `
                                        <div class="text-center text-gray-500">
                                            <div class="text-6xl mb-4">🖼️</div>
                                            <p>Không thể hiển thị hình ảnh</p>
                                        </div>
                                    `;
                }}
              />
            </div>
          )}

          {fileType === "pdf" && (
            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4 min-h-[300px]">
              <div className="text-center">
                <div className="text-6xl mb-4">📄</div>
                <p className="text-gray-700 font-medium">{file.file_name}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatFileSize(file.file_size)}
                </p>
                <a
                  href={file.file_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Xem PDF
                </a>
              </div>
            </div>
          )}

          {fileType === "text" && (
            <div className="bg-gray-50 rounded-lg p-4 min-h-[200px]">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
                {file.content || "Không có nội dung để hiển thị"}
              </pre>
            </div>
          )}

          {(fileType === "document" ||
            fileType === "spreadsheet" ||
            fileType === "other") && (
            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4 min-h-[300px]">
              <div className="text-center">
                <div className="text-6xl mb-4">
                  {fileType === "document"
                    ? "📝"
                    : fileType === "spreadsheet"
                      ? "📊"
                      : "📁"}
                </div>
                <p className="text-gray-700 font-medium">{file.file_name}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatFileSize(file.file_size)}
                </p>
                <a
                  href={file.file_path}
                  download
                  className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Tải xuống
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;
