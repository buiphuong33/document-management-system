import React, { useState } from "react";

const FileThumbnail = ({ file, className = "w-full h-full" }) => {
  const [error, setError] = useState(false);

  if (!file) return null;

  // ===== NẾU CÓ THUMBNAIL, HIỂN THỊ =====
  if (file.thumb_path) {
    return (
      <img
        src={`http://localhost:3000${file.thumb_path}`}
        alt={file.title || file.file_name}
        className={`${className} object-cover`}
        onError={() => setError(true)}
      />
    );
  }

  // ===== FALLBACK: HIỂN THỊ ICON =====
  const getFileIcon = (filename) => {
    if (!filename) return "📄";
    const ext = filename.split(".").pop().toLowerCase();
    const icons = {
      pdf: "📄",
      docx: "📝",
      xlsx: "📊",
      xls: "📊",
      pptx: "📑",
      jpg: "🖼️",
      png: "🖼️",
      gif: "🖼️",
      svg: "🖼️",
      txt: "📃",
      zip: "📦",
      rar: "📦",
      folder: "📁",
    };
    return icons[ext] || "📄";
  };

  return (
    <div
      className={`${className} bg-gray-50 flex items-center justify-center text-4xl`}
    >
      {getFileIcon(file?.file_name)}
    </div>
  );
};

export default FileThumbnail;
