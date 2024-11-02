import React from 'react';

type Props = {
  setColumnExcel: React.Dispatch<React.SetStateAction<object[]>>;
}

const createColumnExcel = ({ setColumnExcel }: Props) => {
  const createColumn = (columnObject: { [key: string]: any }) => {
    setColumnExcel([]);

    const removeExtraColumn = ['deposit_hash', 'network_token_standard', 'coin_code', 'preliminary_reference', 'preliminary_model' , 'rate', 'deposit_block_date', 'network_name', 'currency', 'coin_name'];
    if (columnObject) {
      const filteredObject = Object.keys(columnObject).reduce((acc, key) => {
        if (!removeExtraColumn.includes(key)) {
          acc[key] = columnObject[key];
        }
        return acc;
      }, {} as { [key: string]: any });

      Object.keys(filteredObject).map((item) => {
        setColumnExcel((prevState: any) => [
          ...prevState,
          {
            key: item,
            header: item,
            width: 55
          }
        ]);
      });
    }
  };
  return { createColumn };
};

export default createColumnExcel;
