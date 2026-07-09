import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "../../api/axios";

// SVG Icons
const Icons = {
  Close: () => (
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
  Folder: () => (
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
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
      />
    </svg>
  ),
};

const UploadModal = ({ isOpen, onClose, onUploadSuccess, parentId }) => {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [unitId, setUnitId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadMode, setUploadMode] = useState("file");
  const [uploadProgress, setUploadProgress] = useState(0);

  // ===== KIỂM TRA QUYỀN UPLOAD PUBLIC =====
  const canUploadPublic =
    user?.role === "SYSTEM_ADMIN" || user?.role === "UNIT_ADMIN";

  const resetForm = () => {
    setFiles([]);
    setTitle("");
    setDescription("");
    setIsPublic(false);
    setUnitId("");
    setError("");
    setUploadMode("file");
    setUploadProgress(0);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      if (selectedFiles.length === 1 && !title) {
        setTitle(selectedFiles[0].name);
      }
    }
  };

  const handleFolderChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      const firstFile = selectedFiles[0];
      const folderName = firstFile.webkitRelativePath.split("/")[0];
      if (!title) {
        setTitle(folderName);
      }
    }
  };

  // ===== HÀM REFRESH STORAGE =====
  const refreshStorageInfo = async () => {
    try {
      // Gọi API storage với timestamp để tránh cache
      const response = await axios.get("/api/users/storage", {
        params: {
          _t: Date.now() // Force refresh
        },
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      if (response.data.success) {
        // Dispatch event để các component khác cập nhật
        window.dispatchEvent(new CustomEvent('storageUpdated', {
          detail: response.data.data
        }));
        
        return response.data.data;
      }
    } catch (error) {
      console.error("❌ Error refreshing storage:", error);
    }
  };

  // ===== HÀM UPLOAD FILE =====
  const uploadFile = async (file) => {
    const fileFormData = new FormData();
    fileFormData.append("file", file);
    fileFormData.append("title", file.name);
    fileFormData.append("description", description || "");
    fileFormData.append("is_public", isPublic);
    if (isPublic && unitId) {
      fileFormData.append("unit_id", unitId);
    }
    if (parentId) {
      fileFormData.append("parent_id", parentId);
    }

    return await axios.post("/documents", fileFormData, {
      headers: { 
        "Content-Type": "multipart/form-data" 
      },
      // ===== THÊM PROGRESS =====
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadProgress(percentCompleted);
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      setError("Vui lòng chọn file hoặc folder");
      return;
    }

    setLoading(true);
    setError("");
    setUploadProgress(0);

    try {
      // Upload từng file
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await uploadFile(file);
        
        // Cập nhật progress cho từng file
        const progress = Math.round(((i + 1) / files.length) * 100);
        setUploadProgress(progress);
      }

      // ===== QUAN TRỌNG: ĐỢI DB COMMIT =====
      await new Promise(resolve => setTimeout(resolve, 500));

      // ===== REFRESH STORAGE SAU KHI UPLOAD =====
      await refreshStorageInfo();

      // ===== GỌI CALLBACK =====
      if (onUploadSuccess) {
        await onUploadSuccess();
      }

      // ===== ĐÓNG MODAL =====
      handleClose();

    } catch (error) {
      console.error("❌ Upload error:", error);
      setError(error.response?.data?.message || "Lỗi upload");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Upload tài liệu</h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
          >
            <Icons.Close />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Chế độ upload */}
            <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setUploadMode("file")}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${
                  uploadMode === "file"
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                📄 File
              </button>
              <button
                type="button"
                onClick={() => setUploadMode("folder")}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${
                  uploadMode === "folder"
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                📁 Folder
              </button>
            </div>

            {/* File input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {uploadMode === "file" ? "Chọn file" : "Chọn folder"} *
              </label>
              <div className="relative">
                <input
                  type="file"
                  onChange={
                    uploadMode === "file"
                      ? handleFileChange
                      : handleFolderChange
                  }
                  className="w-full p-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-orange-500 transition file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                  multiple={uploadMode === "folder"}
                  {...(uploadMode === "folder" && { webkitdirectory: true })}
                  required
                />
              </div>
              {files.length > 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  Đã chọn {files.length}{" "}
                  {uploadMode === "file" ? "file" : "file trong folder"}
                </p>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Tiêu đề *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                placeholder="Nhập tiêu đề tài liệu"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Mô tả
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                className="mt-1 w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition resize-none"
                placeholder="Nhập mô tả (tùy chọn)"
              />
            </div>

            {/* ===== PUBLIC CHECKBOX (CHỈ HIỂN THỊ KHI CÓ QUYỀN) ===== */}
            {canUploadPublic && (
              <>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <label htmlFor="isPublic" className="text-sm text-gray-700">
                    Tài liệu công khai (cho đơn vị)
                  </label>
                </div>

                {/* Unit ID */}
                {isPublic && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Đơn vị *
                    </label>
                    <select
                      value={unitId}
                      onChange={(e) => setUnitId(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition bg-white"
                      required={isPublic}
                    >
                      <option value="">Chọn đơn vị</option>
                      <option value="1">Công ty ABC</option>
                      <option value="2">Phòng Kỹ thuật</option>
                      <option value="3">Phòng Kinh doanh</option>
                    </select>
                  </div>
                )}
              </>
            )}

            {/* ===== PROGRESS BAR ===== */}
            {loading && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Đang upload...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
                disabled={loading}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Icons.Upload />
                {loading ? "Đang upload..." : "Upload"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;