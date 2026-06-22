import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../api/axios";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDocuments();
  }, [filter, search]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents", {
        params: { type: filter, search },
      });
      setDocuments(response.data.data.documents);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;

    try {
      await axios.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      alert("Lỗi xóa tài liệu");
    }
  };

  const handleToggleImportant = async (id) => {
    try {
      await axios.patch(`/documents/${id}/important`);
      fetchDocuments();
    } catch (error) {
      alert("Lỗi cập nhật");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý tài liệu</h1>
        <Link
          to="/upload"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Upload tài liệu
        </Link>
      </div>

      {/* Bộ lọc và tìm kiếm */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-wrap gap-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded"
          >
            <option value="all">Tất cả</option>
            <option value="personal">Cá nhân</option>
            <option value="public">Công khai</option>
            <option value="shared">Được chia sẻ</option>
          </select>

          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border rounded"
          />

          <button
            onClick={fetchDocuments}
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
          >
            Tìm kiếm
          </button>
        </div>
      </div>

      {/* Danh sách tài liệu */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-6 text-center">Đang tải...</div>
        ) : documents.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            Không có tài liệu nào
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    File
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {doc.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {doc.file_name}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          doc.is_public
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {doc.is_public ? "Công khai" : "Cá nhân"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {doc.is_important && (
                        <span className="text-yellow-500">⭐ Quan trọng</span>
                      )}
                    </td>
                    <td className="px-6 py-4 space-x-2">
                      <Link
                        to={`/documents/${doc.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Xem
                      </Link>
                      <button
                        onClick={() => handleToggleImportant(doc.id)}
                        className="text-yellow-600 hover:text-yellow-800"
                      >
                        {doc.is_important ? "Bỏ đánh dấu" : "Đánh dấu"}
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
