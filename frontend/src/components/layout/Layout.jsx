// frontend/src/components/layout/Layout.jsx
import React from "react";
import Sidebar from "./Sidebar";

const Layout = ({
  children,
  onUploadClick, // ← Nhận từ trang cha
  onCreateFolderClick, // ← Nhận từ trang cha
}) => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        onUploadClick={onUploadClick}
        onCreateFolderClick={onCreateFolderClick}
      />
      <main className="flex-1 ml-64 p-8">{children}</main>
    </div>
  );
};

export default Layout;
