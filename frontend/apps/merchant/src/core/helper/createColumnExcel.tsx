import React from 'react';

type Props = {
  setColumnExcel: React.Dispatch<React.SetStateAction<object[]>>;
}

const createColumnExcel = ({ setColumnExcel }: Props ) => {
  const createColumn = (columnObject: object) => {
    setColumnExcel([]);
    if (columnObject) {
      Object.keys(columnObject).map((item) => {
        setColumnExcel((prevState: any) => [
          ...prevState,
          {
            key: item,
            header: item,
            width: 55
          }
        ])
      })
    }
  }
  return {createColumn}
}

export default createColumnExcel;
