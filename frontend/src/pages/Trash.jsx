import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";
import Layout from "../components/layout/Layout";
import FileGrid from "../components/documents/FileGrid";
import FileList from "../components/documents/FileList";
import FilterBar from "../components/documents/FilterBar";

const Trash = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTrashDocuments();
  }, []);

  const fetchTrashDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents/trash");
      setDocuments(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy thùng rác:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.patch(`/documents/${id}/restore`);
      fetchTrashDocuments();
    } catch (error) {
      alert("Lỗi khôi phục tài liệu");
    }
  };

  const handlePermanentDelete = async (id) => {
    if (
      !confirm(
        "Bạn có chắc muốn xóa vĩnh viễn tài liệu này? Hành động này không thể hoàn tác!",
      )
    )
      return;
    try {
      await axios.delete(`/documents/${id}/permanent`);
      fetchTrashDocuments();
    } catch (error) {
      alert("Lỗi xóa vĩnh viễn");
    }
  };

  const handleSearchSubmit = () => {
    fetchTrashDocuments();
  };

  const items = documents.map((doc) => ({
    ...doc,
    type: doc.is_folder ? "folder" : "file",
  }));

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Trash</h1>
          <p className="text-sm text-gray-500 mt-1">
            Tài liệu đã bị xóa (lưu trong 30 ngày)
          </p>
        </div>

        <FilterBar
          filter="all"
          onFilterChange={() => {}}
          search={search}
          onSearchChange={setSearch}
          onSearchSubmit={handleSearchSubmit}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-500">Empty Trash</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="px-4 py-3 hover:bg-gray-50 transition flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="text-xl flex-shrink-0">📄</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-gray-800 truncate">
                        {item.title || item.file_name}
                      </div>
                      <div className="text-xs text-gray-400">
                        Xóa vào:{" "}
                        {item.deletedAt
                          ? new Date(item.deletedAt).toLocaleString("vi-VN")
                          : "N/A"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleRestore(item.id)}
                      className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded transition"
                    >
                      Restore
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(item.id)}
                      className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition"
                    >
                      Permanently delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Trash;
