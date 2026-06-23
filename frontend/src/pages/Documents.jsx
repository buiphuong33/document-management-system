import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import axios from "../api/axios";
import Layout from "../components/layout/Layout";
import UploadModal from "../components/documents/UploadModal";
import CreateFolderModal from "../components/documents/CreateFolderModal";
import FileGrid from "../components/documents/FileGrid";
import FileList from "../components/documents/FileList";
import Breadcrumb from "../components/documents/Breadcrumb";
import FilterBar from "../components/documents/FilterBar";

const Documents = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, [filter, search, currentFolderId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);

      // Nếu đang ở trong folder
      if (currentFolderId) {
        const response = await axios.get(
          `/documents/folders/${currentFolderId}/contents`,
        );
        setDocuments(response.data.data || []);
      } else {
        // Ở root: lấy file không có parent_id
        const response = await axios.get("/documents", {
          params: {
            type: filter,
            search,
            parent_id: "null",
          },
        });
        setDocuments(response.data.data.documents || []);
      }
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

  const handleUploadSuccess = () => {
    fetchDocuments();
  };

  const handleCreateFolderSuccess = () => {
    fetchDocuments();
  };

  const handleDoubleClick = (item) => {
    if (item.is_folder) {
      setCurrentPath([...currentPath, item]);
      setCurrentFolderId(item.id);
    }
  };

  const handleBreadcrumbNavigate = (index) => {
    if (index === -1) {
      setCurrentPath([]);
      setCurrentFolderId(null);
    } else {
      const newPath = currentPath.slice(0, index + 1);
      setCurrentPath(newPath);
      setCurrentFolderId(newPath[newPath.length - 1]?.id || null);
    }
  };

  const handleSearchSubmit = () => {
    fetchDocuments();
  };

  const items = documents.map((doc) => ({
    ...doc,
    type: doc.is_folder ? "folder" : "file",
  }));

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tài liệu</h1>
            <Breadcrumb
              items={currentPath}
              onNavigate={handleBreadcrumbNavigate}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsCreateFolderModalOpen(true)}
              className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
            >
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span>Folder mới</span>
            </button>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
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
              <span>Upload</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onSearchSubmit={handleSearchSubmit}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* File Grid / List */}
        {viewMode === "grid" ? (
          <FileGrid
            items={items}
            loading={loading}
            onToggleImportant={handleToggleImportant}
            onDelete={handleDelete}
            onDoubleClick={handleDoubleClick}
          />
        ) : (
          <FileList
            items={items}
            onToggleImportant={handleToggleImportant}
            onDelete={handleDelete}
          />
        )}

        {!loading && items.length > 0 && (
          <div className="mt-4 text-sm text-gray-500 text-right">
            Hiển thị {items.length} tài liệu
          </div>
        )}
      </div>

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        parentId={currentFolderId}
      />

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        onSuccess={handleCreateFolderSuccess}
        parentId={currentFolderId}
      />
    </Layout>
  );
};

export default Documents;
