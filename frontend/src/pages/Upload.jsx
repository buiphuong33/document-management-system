import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";

const Upload = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [unitId, setUnitId] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Vui lòng chọn file");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("is_public", isPublic);
    if (isPublic && unitId) {
      formData.append("unit_id", unitId);
    }

    try {
      await axios.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/documents");
    } catch (error) {
      setError(error.response?.data?.message || "Lỗi upload");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Upload tài liệu</h1>

      {error && (
        <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow space-y-4"
      >
        {/* File input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chọn file *
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
          {file && (
            <p className="mt-1 text-sm text-gray-500">
              {file.name} ({(file.size / 1024).toFixed(2)} KB)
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
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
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
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        {/* Public */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-700">
            Tài liệu công khai (cho đơn vị)
          </label>
        </div>

        {/* Unit ID (chỉ hiện khi isPublic) */}
        {isPublic && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Đơn vị *
            </label>
            <input
              type="text"
              placeholder="Nhập Unit ID"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              (1: Công ty ABC, 2: Phòng Kỹ thuật, 3: Phòng Kinh doanh)
            </p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 text-white py-2 px-4 rounded hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? "Đang upload..." : "Upload tài liệu"}
        </button>
      </form>
    </div>
  );
};

export default Upload;
