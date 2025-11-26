import React, { useState } from "react";

interface PaginationProps {
  items: { id: number; name: string; email: string }[];
  itemsPerPage: number;
}

const Pagination: React.FC<PaginationProps> = ({ items, itemsPerPage }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(items.length / itemsPerPage);

  const HandlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentPage(Number(e.target.value));
  };

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = items.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="pagination-container">
      {/* Display Items for Current Page */}
      <div className="employee-list">
        <h3 className="employee-header">Employees on Page {currentPage}</h3>
        <ul className="employee-items">
          {currentItems.map((item) => (
            <li key={item.id} className="employee-item">
              <strong>{item.name}</strong> - {item.email}
            </li>
          ))}
        </ul>
      </div>

       {/* Pagination Controls */}
       <div className="pagination-controls mt-5">
        <button
          className="pagination-button"
          onClick={HandlePrevious}
          disabled={currentPage === 1}
        >
          {"<"}
        </button>
        <span className="pagination-text"> Page </span>
        <select
          className="pagination-select"
          value={currentPage}
          onChange={handleSelectChange}
        >
          {Array.from({ length: totalPages }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
        <span className="pagination-text"> of {totalPages} </span>
        <button
          className="pagination-button"
          onClick={handleNext}
          disabled={currentPage === totalPages}
        >
          {">"}
        </button>
      </div>

    </div>
  );
};

export default Pagination;
