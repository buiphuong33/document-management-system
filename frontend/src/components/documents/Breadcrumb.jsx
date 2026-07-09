import React, { Fragment } from "react";

const Breadcrumb = ({ items, onNavigate }) => {
  const handleClick = (index) => {
    if (onNavigate) {
      onNavigate(index);
    }
  };

  // ===== TẠO KEY DUY NHẤT =====
  const getUniqueKey = (item, index) => {
    return `${item.id}-${index}-${Date.now()}`;
  };

  return (
    <div className="flex items-center gap-2 text-sm text-gray-500">
      <button
        onClick={() => handleClick(-1)}
        className="text-orange-600 hover:text-orange-800 font-medium"
      >
        My Documents
      </button>
      {items.map((item, index) => (
        <Fragment key={getUniqueKey(item, index)}>
          {" "}
          {/* ← SỬA DÒNG NÀY */}
          <span className="text-gray-300">/</span>
          <button
            onClick={() => handleClick(index)}
            className={`hover:text-gray-700 transition ${
              index === items.length - 1
                ? "text-gray-900 font-medium cursor-default"
                : "hover:underline"
            }`}
          >
            {item.title || item.name}
          </button>
        </Fragment>
      ))}
    </div>
  );
};

export default Breadcrumb;
