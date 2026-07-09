import React, { useState, useEffect } from "react";
import axios from "../../api/axios";
import Layout from "../../components/layout/Layout";

const Units = () => {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    parent_id: "",
    description: "",
  });

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/admin/units/tree");
      setUnits(response.data.data || []);
    } catch (error) {
      console.error("Lỗi lấy units:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUnit) {
        await axios.put(`/admin/units/${editingUnit.id}`, formData);
      } else {
        await axios.post("/admin/units", formData);
      }
      fetchUnits();
      setShowModal(false);
      resetForm();
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi lưu đơn vị");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa đơn vị này?")) return;
    try {
      await axios.delete(`/admin/units/${id}`);
      fetchUnits();
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi xóa đơn vị");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      parent_id: "",
      description: "",
    });
    setEditingUnit(null);
  };

  const openEditModal = (unit) => {
    setEditingUnit(unit);
    setFormData({
      name: unit.name,
      parent_id: unit.parent_id || "",
      description: unit.description || "",
    });
    setShowModal(true);
  };

  // Render cây đơn vị
  const renderUnitTree = (items, level = 0) => {
    return items.map((item) => (
      <React.Fragment key={item.id}>
        <tr className="hover:bg-gray-50 transition">
          <td className="px-6 py-4">
            <div
              style={{ paddingLeft: `${level * 24}px` }}
              className="flex items-center gap-2"
            >
              {level > 0 && "└── "}
              <span className="text-sm font-medium text-gray-900">
                {item.name}
              </span>
            </div>
          </td>
          <td className="px-6 py-4 text-sm text-gray-500">
            {item.description || "--"}
          </td>
          <td className="px-6 py-4 text-sm text-gray-500">
            {item.children?.length || 0} đơn vị con
          </td>
          <td className="px-6 py-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => openEditModal(item)}
                className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition"
              >
                Xóa
              </button>
            </div>
          </td>
        </tr>
        {item.children && renderUnitTree(item.children, level + 1)}
      </React.Fragment>
    ));
  };

  // Lấy danh sách unit để chọn parent (flatten)
  const flattenUnits = (items, result = []) => {
    items.forEach((item) => {
      result.push(item);
      if (item.children) {
        flattenUnits(item.children, result);
      }
    });
    return result;
  };

  const allUnits = flattenUnits(units);

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Quản lý đơn vị</h1>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Thêm đơn vị
          </button>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tên đơn vị
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Mô tả
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Đơn vị con
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {renderUnitTree(units)}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingUnit ? "Sửa đơn vị" : "Thêm đơn vị mới"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Tên đơn vị *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Đơn vị cha
                  </label>
                  <select
                    value={formData.parent_id}
                    onChange={(e) =>
                      setFormData({ ...formData, parent_id: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Không có (đơn vị gốc)</option>
                    {allUnits.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Mô tả
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingUnit ? "Cập nhật" : "Thêm đơn vị"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Units;
