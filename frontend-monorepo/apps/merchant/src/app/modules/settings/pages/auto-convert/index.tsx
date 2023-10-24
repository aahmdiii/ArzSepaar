import {FC, useState} from 'react';
import ModalConvert from './core/components/ModalConvert';
import MainPage from './core/components/MainPage';

const AutoConvert:FC = () => {
  const [ openModal, setOpenModal ] = useState<boolean>(false);
  return (
    <>
      <MainPage callback={() => setOpenModal(true)}/>
      <ModalConvert isOpen={openModal} setIsOpen={setOpenModal} />
    </>
  )
}

export default AutoConvert;
