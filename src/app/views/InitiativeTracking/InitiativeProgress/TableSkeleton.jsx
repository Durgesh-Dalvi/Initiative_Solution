import React from "react";
import ContentLoader from "react-content-loader";

const TableSkeleton = ({ rows = 5, columnWidths = [] }) => {
  const rowHeight = 40;

  return (
    <ContentLoader
      speed={2}
      width="100%"
      height={rows * rowHeight}
      backgroundColor="#f3f3f3"
      foregroundColor="#ecebeb"
      style={{ width: "100%", marginTop: "10px" }}
    >
      {Array.from({ length: rows }).map((_, rowIndex) =>
        columnWidths.map((width, colIndex) => {
          const xOffset = columnWidths.slice(0, colIndex).reduce((sum, w) => sum + w, 0);
          return (
            <rect
              key={`${rowIndex}-${colIndex}`}
              x={xOffset}  // No gap here
              y={rowIndex * rowHeight}
              rx="4"
              ry="4"
              width={width}
              height={rowHeight - 10} // Adjust this if you want it tighter
            />
          );
        })
      )}
    </ContentLoader>
  );
};

export default TableSkeleton;
