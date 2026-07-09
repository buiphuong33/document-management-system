import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";
import Layout from "../components/layout/Layout";
import FileGrid from "../components/documents/FileGrid";
import FileList from "../components/documents/FileList";
import FilterBar from "../components/documents/FilterBar";

const Important = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchImportantDocuments();
  }, []);

  const fetchImportantDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/documents/important");
      setDocuments(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy tài liệu quan trọng:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;
    try {
      await axios.delete(`/documents/${id}`);
      fetchImportantDocuments();
    } catch (error) {
      alert("Lỗi xóa tài liệu");
    }
  };

  const handleToggleImportant = async (id) => {
    try {
      await axios.patch(`/documents/${id}/important`);
      fetchImportantDocuments();
    } catch (error) {
      alert("Lỗi cập nhật");
    }
  };

  const handleSearchSubmit = () => {
    fetchImportantDocuments();
  };

  const items = documents.map((doc) => ({
    ...doc,
    type: doc.is_folder ? "folder" : "file",
  }));

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Important</h1>
          <p className="text-sm text-gray-500 mt-1">
            Tài liệu được đánh dấu quan trọng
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
            <div className="text-6xl mb-4">⭐</div>
            <p className="text-gray-500">
              Chưa có tài liệu nào được đánh dấu quan trọng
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

export default Important;
