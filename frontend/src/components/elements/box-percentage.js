import React from "react";

const BoxPercentage = ({ percent, color }) => {
  return (
    <div className="panel-content-table-statistics-percentage">
      <div style={{ width: `${percent}%`, height: "100%", backgroundColor: color, borderRadius: 5 }}></div>
    </div>
  );
};

export default BoxPercentage;
