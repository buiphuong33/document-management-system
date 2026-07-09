import React, { useState, useEffect } from "react";
import axios from "../../api/axios";

const ShareModal = ({ isOpen, onClose, documentId, onShareSuccess }) => {
  const [users, setUsers] = useState([]);
  const [sharedUsers, setSharedUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [permission, setPermission] = useState("VIEW");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isOpen && documentId) {
      fetchUsers();
      fetchSharedUsers();
    }
  }, [isOpen, documentId, search]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get("/users/share", {
        params: { search },
      });
      setUsers(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy users:", error);
    }
  };

  const fetchSharedUsers = async () => {
    try {
      const response = await axios.get(`/documents/${documentId}/shared-users`);
      setSharedUsers(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách chia sẻ:", error);
    }
  };

  const handleShare = async () => {
    if (!selectedUser) {
      setError("Vui lòng chọn người dùng");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await axios.post(`/documents/${documentId}/share`, {
        shared_with_user_id: selectedUser.id,
        permission: permission,
      });
      setSuccess("Chia sẻ thành công!");
      setSelectedUser(null);
      setPermission("VIEW");
      fetchSharedUsers();
      if (onShareSuccess) onShareSuccess();
    } catch (error) {
      setError(error.response?.data?.message || "Lỗi chia sẻ");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveShare = async (userId) => {
    if (!confirm("Bạn có chắc muốn hủy chia sẻ này?")) return;

    try {
      await axios.delete(`/documents/${documentId}/share/${userId}`);
      fetchSharedUsers();
      setSuccess("Hủy chia sẻ thành công");
    } catch (error) {
      setError("Lỗi hủy chia sẻ");
    }
  };

  const getPermissionLabel = (perm) => {
    return perm === "VIEW" ? "View" : "Edit";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Chia sẻ tài liệu</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition text-gray-400 hover:text-gray-700"
          >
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
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl text-sm mb-4">
              ✅ {success}
            </div>
          )}

          {/* Search user */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tìm người dùng
            </label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  fetchUsers();
                }}
                placeholder="Nhập tên hoặc email..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
              />
              <div className="absolute right-3 top-3 text-gray-400">🔍</div>
            </div>
          </div>

          {/* User list */}
          {users.length > 0 && (
            <div className="max-h-40 overflow-y-auto mb-4 border border-gray-200 rounded-xl">
              {users.map((user) => {
                const alreadyShared = sharedUsers.some(
                  (s) => s.shared_with_user_id === user.id,
                );
                return (
                  <div
                    key={user.id}
                    className={`px-4 py-2.5 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${
                      selectedUser?.id === user.id ? "bg-orange-50" : ""
                    } ${alreadyShared ? "opacity-50" : ""}`}
                    onClick={() => {
                      if (!alreadyShared) {
                        setSelectedUser(user);
                        setError("");
                      }
                    }}
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {user.full_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {user.email} • {user.username}
                      </div>
                    </div>
                    {alreadyShared && (
                      <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        Đã chia sẻ
                      </span>
                    )}
                    {selectedUser?.id === user.id && !alreadyShared && (
                      <span className="text-xs text-orange-600">✓ Chọn</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected user */}
          {selectedUser && (
            <div className="bg-orange-50 rounded-xl p-3 mb-4 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-orange-900">
                  {selectedUser.full_name}
                </span>
                <span className="text-xs text-orange-700 ml-2">
                  ({selectedUser.email})
                </span>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-orange-600 hover:text-orange-800 text-sm"
              >
                ✕
              </button>
            </div>
          )}

          {/* Permission */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quyền truy cập
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setPermission("VIEW")}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  permission === "VIEW"
                    ? "bg-orange-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                View
              </button>
              <button
                onClick={() => setPermission("EDIT")}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  permission === "EDIT"
                    ? "bg-orange-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Edit
              </button>
            </div>
          </div>

          {/* Share button */}
          <button
            onClick={handleShare}
            disabled={loading || !selectedUser}
            className="w-full py-2.5 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Đang chia sẻ..." : "Chia sẻ"}
          </button>

          {/* Shared users list */}
          {sharedUsers.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Đã chia sẻ với ({sharedUsers.length})
              </h4>
              <div className="space-y-2">
                {sharedUsers.map((share) => (
                  <div
                    key={share.id}
                    className="flex items-center justify-between bg-gray-50 rounded-xl p-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {share.sharedWithUser?.full_name || "Unknown"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {getPermissionLabel(share.permission)}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        handleRemoveShare(share.shared_with_user_id)
                      }
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Hủy chia sẻ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
