import React from "react";
import FileItem from "./FileItem";

const FileGrid = ({
  items,
  onToggleImportant,
  onDelete,
  onDoubleClick,
  loading,
}) => {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-6xl mb-4">📂</div>
        <p className="text-gray-500">Không có tài liệu nào</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
      {items.map((item) => (
        <FileItem
          key={item.id}
          item={item}
          onToggleImportant={onToggleImportant}
          onDelete={onDelete}
          onDoubleClick={onDoubleClick}
        />
      ))}
    </div>
  );
};

export default FileGrid;
