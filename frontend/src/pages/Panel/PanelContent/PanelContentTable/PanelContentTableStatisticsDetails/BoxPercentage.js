import React from "react";

export default function BoxPercentage({ percent, color }) {
  return (
    <div className="panel-content-table-statistics-percentage">
      <div style={{ width: `${percent}%`, height: "100%", backgroundColor: color, borderRadius: 5 }}></div>
    </div>
  );
};
