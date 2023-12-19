import { ZionModal, ZionSelect } from '@new-zion/theme-ui';
import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { IOptionSelect } from '@merchant/app/modules/settings/core/model';

export interface IModalNewWallet {
  isOpen: boolean;
  setIsOpen: (event: boolean) => void;
  selectCallBack: (event: string) => void;
  currencyValue: string;
  submitAction: () => void;
  setAddress: (event: string) => void;
  currencyList: IOptionSelect[];
}

export const currencyList = [
  {
    label: 'BNB',
    value: 'BNB',
  },
  {
    label: 'BTC',
    value: 'BTC',
  },
];

const ModalNewWallet: FC<IModalNewWallet> = ({
  isOpen,
  setIsOpen,
  selectCallBack,
  currencyValue,
  submitAction,
  setAddress,
  currencyList,
}) => {
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
      <Box>
        <Typography variant="xLarge">Add new wallet</Typography>
        <Box my={2}>
          <ZionSelect
            options={currencyList}
            value={currencyValue}
            callback={(event) => selectCallBack(event as string)}
          />
        </Box>
        <TextField
          placeholder="Please Enter Address"
          onChange={(event) => setAddress(event.target.value)}
        />
      </Box>
      <Button variant="contained" onClick={submitAction}>
        Submit
      </Button>
    </ZionModal>
  );
};

export default ModalNewWallet;
