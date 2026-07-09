import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";
import Layout from "../components/layout/Layout";
import FileGrid from "../components/documents/FileGrid";
import FileList from "../components/documents/FileList";
import FilterBar from "../components/documents/FilterBar";

const Shared = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [filterType, setFilterType] = useState("all"); // 'all', 'by-me', 'with-me'
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchSharedDocuments();
  }, [filterType]);

  const fetchSharedDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents/shared", {
        params: { type: filterType },
      });
      setDocuments(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách chia sẻ:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;
    try {
      await axios.delete(`/documents/${id}`);
      fetchSharedDocuments();
    } catch (error) {
      alert("Lỗi xóa tài liệu");
    }
  };

  const handleToggleImportant = async (id) => {
    try {
      await axios.patch(`/documents/${id}/important`);
      fetchSharedDocuments();
    } catch (error) {
      alert("Lỗi cập nhật");
    }
  };

  const handleSearchSubmit = () => {
    fetchSharedDocuments();
  };

  const items = documents.map((doc) => ({
    ...doc,
    type: doc.is_folder ? "folder" : "file",
  }));

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Chia sẻ</h1>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý tài liệu đã chia sẻ và được chia sẻ với bạn
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilterType("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filterType === "all"
                ? "bg-orange-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setFilterType("by-me")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filterType === "by-me"
                ? "bg-orange-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Tôi đã chia sẻ
          </button>
          <button
            onClick={() => setFilterType("with-me")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filterType === "with-me"
                ? "bg-orange-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Được chia sẻ với tôi
          </button>
        </div>

        {/* Filter Bar */}
        <FilterBar
          filter="all"
          onFilterChange={() => {}}
          search={search}
          onSearchChange={setSearch}
          onSearchSubmit={handleSearchSubmit}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* File Grid / List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-6xl mb-4">🔗</div>
            <p className="text-gray-500">
              {filterType === "by-me"
                ? "Bạn chưa chia sẻ tài liệu nào"
                : filterType === "with-me"
                  ? "Chưa có tài liệu nào được chia sẻ với bạn"
                  : "Chưa có tài liệu nào được chia sẻ"}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <FileGrid
            items={items}
            loading={loading}
            onToggleImportant={handleToggleImportant}
            onDelete={handleDelete}
            onDoubleClick={() => {}}
          />
        ) : (
          <FileList
            items={items}
            onToggleImportant={handleToggleImportant}
            onDelete={handleDelete}
          />
        )}
      </div>
    </Layout>
  );
};

export default Shared;
