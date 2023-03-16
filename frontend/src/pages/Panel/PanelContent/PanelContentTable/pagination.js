import React from "react";
import ForwardPng from "../../../../media/png/forward.png";
import BackwardPng from "../../../../media/png/backward.png";
import FastForwardPng from "../../../../media/png/fast-forward.png";
import FastBackwardPng from "../../../../media/png/fast-backward.png";

export default function Pagination({pages, page = 1, setPage}) {
  if (!pages && pages == 0) return null;
  return (
    <div className="pagination-container">
      <div style={{display: "inline-flex", alignItems: "center"}}>
        <img src={FastBackwardPng} alt="FastBackwardPng" className="pagination-icon-big" onClick={() => setPage(1)}/>
        <img src={BackwardPng} alt="BackwardPng" className="pagination-icon" onClick={() => setPage(Math.max(page - 1, 1))}/>
        <div className="pagination-pages">
          {[...Array(Math.min(pages, 15))].map((x, i) => {
            let addPage = page < 8 ? page : Math.max(8, page - pages + 15);
            const newI = page - addPage + i + 1;
            return (
              <div key={i} className={`pagination-page ${newI === page ? "page-selected" : ""}`} onClick={() => setPage(newI)}>
                {newI}
              </div>
            );
          })}
        </div>
        <img src={ForwardPng} alt="ForwardPng" className="pagination-icon" onClick={() => setPage(Math.min(page + 1, pages))}/>
        <img src={FastForwardPng} alt="FastForwardPng" className="pagination-icon-big" onClick={() => setPage(pages)}/>
      </div>
    </div>
  );
};
