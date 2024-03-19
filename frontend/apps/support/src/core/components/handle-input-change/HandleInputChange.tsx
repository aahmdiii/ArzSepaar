import { FC } from 'react';

type HandleInout = {
  field: string;
  value: string | number;
  setInputValues: any;
  inputValues: any;
}

const HandleInputChange:FC<HandleInout> = ({ field, value, setInputValues, inputValues }) => {
  setInputValues({...inputValues, [field]: value});
  return null;
};

export default HandleInputChange;
