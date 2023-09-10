import React, { useState } from 'react';
import { ReactComponent as ArrowBottom } from '../../../media/svg/arrow-bottom.svg';
import { ReactComponent as ArrowTop } from '../../../media/svg/arrow-top.svg';
import styles from '../index.module.scss';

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
    <div style={{ width: '90%' }}>
      {data.map((item) => (
        <div key={item.id}>
          <button
            type="button"
            className={styles.btnAccording}
            onClick={() => toggleItem(item.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                toggleItem(item.id);
              }
            }}
          >
            {item.title}
            {' '}
            {expandedItems.includes(item.id) ? (
              <ArrowTop style={{ width: '20px', marginLeft: '5px' }} />
            ) : (
              <ArrowBottom style={{ width: '20px', marginLeft: '5px' }} />
            )}
          </button>
          <div>
            {expandedItems.includes(item.id) && <div>{item.content}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
