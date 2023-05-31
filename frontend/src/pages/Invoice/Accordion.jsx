import React, { useState } from 'react';

export default function Accordion({ data }) {
  const [expandedItems, setExpandedItems] = useState([]);

  const toggleItem = (itemId) => {
    if (expandedItems.includes(itemId)) {
      setExpandedItems(expandedItems.filter((id) => id !== itemId));
    } else {
      setExpandedItems([...expandedItems, itemId]);
    }
  };

  return (
    <div>
      {data.map((item) => (
        <div key={item.id}>
          <button
            type="button"
            style={{ fontWeight: 'bold', fontSize: '17px', marginBottom: '10px' }}
            onClick={() => toggleItem(item.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                toggleItem(item.id);
              }
            }}
          >
            {item.title}
            {' '}
            {expandedItems.includes(item.id) ? '-' : '+'}
          </button>
          <div>
            {expandedItems.includes(item.id) && <div>{item.content}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
