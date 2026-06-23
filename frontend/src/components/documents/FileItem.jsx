import React, { useState } from "react";
import { Link } from "react-router-dom";
import FilePreviewModal from "./FilePreviewModal";

// SVG Icons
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
  StarFilled: () => (
    <svg
      className="w-4 h-4 text-yellow-500"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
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
};

const FileItem = ({
  item,
  onOpen,
  onToggleImportant,
  onDelete,
  onDoubleClick,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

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
  const fileIcon = isFolder ? "Folder" : "File";

  const handleClick = (e) => {
    if (isFolder) {
      onDoubleClick?.(item);
    } else {
      setShowPreview(true);
    }
  };

  return (
    <>
      <div
        className="group relative p-4 rounded-lg hover:bg-gray-50 transition cursor-pointer border border-transparent hover:border-gray-200"
        onClick={handleClick}
        onDoubleClick={() => onDoubleClick?.(item)}
      >
        {/* Icon */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {isFolder ? <Icons.Folder /> : <Icons.File extension={extension} />}

            {/* Star badge */}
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
                {formatFileSize(item.file_size)}
              </div>
            )}
          </div>
        </div>

        {/* Actions - Hover */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
          <div className="flex items-center gap-0.5 bg-white rounded-lg shadow-sm border border-gray-200">
            {!isFolder && (
              <>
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
                  {item.is_important ? <Icons.StarFilled /> : <Icons.Star />}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(item.id);
                  }}
                  className="p-1.5 rounded hover:bg-red-50 transition text-gray-400 hover:text-red-500"
                  title="Xóa"
                >
                  <Icons.Trash />
                </button>
              </>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
            >
              <Icons.MoreVertical />
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {!isFolder && (
        <FilePreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          file={item}
        />
      )}
    </>
  );
};

export default FileItem;
