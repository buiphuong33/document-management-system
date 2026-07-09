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
import ShareModal from "../components/documents/ShareModal";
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
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareDocumentId, setShareDocumentId] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, [filter, search, currentFolderId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);

      if (currentFolderId) {
        const response = await axios.get(
          `/documents/folders/${currentFolderId}/contents`,
        );
        setDocuments(response.data.data || []);
      } else {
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

  const handleShare = (documentId) => {
    setShareDocumentId(documentId);
    setShareModalOpen(true);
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
    <Layout
      onUploadClick={() => setIsUploadModalOpen(true)} // ← Truyền hàm mở modal
      onCreateFolderClick={() => setIsCreateFolderModalOpen(true)} // ← Truyền hàm mở modal
    >
      <div className="p-6">
        {/* Header - ĐÃ XÓA CÁC NÚT */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tài liệu</h1>
            <Breadcrumb
              items={currentPath}
              onNavigate={handleBreadcrumbNavigate}
            />
          </div>
          {/* Không còn nút Upload và Folder mới ở đây nữa */}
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
            onShare={handleShare}
          />
        ) : (
          <FileList
            items={items}
            onToggleImportant={handleToggleImportant}
            onDelete={handleDelete}
            onShare={handleShare}
            onDoubleClick={handleDoubleClick}
          />
        )}

        {!loading && items.length > 0 && (
          <div className="mt-4 text-sm text-gray-500 text-right">
            Hiển thị {items.length} tài liệu
          </div>
        )}
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        parentId={currentFolderId}
      />

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => {
          setShareModalOpen(false);
          setShareDocumentId(null);
        }}
        documentId={shareDocumentId}
        onShareSuccess={fetchDocuments}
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
