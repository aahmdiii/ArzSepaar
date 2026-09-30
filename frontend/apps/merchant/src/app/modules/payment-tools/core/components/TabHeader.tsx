import { ArzSepaarTab } from '@new-arzsepaar/theme-ui';
import {
  IListTabsItem,
} from '@merchant/app/modules/payment-tools/core/constant';
import Box from '@mui/material/Box';
import React, { FC } from 'react';

export interface ITab {
  listItemTab: IListTabsItem[];
  val: string;
  callback: (newValue: string) => void;
}

const TabHeader: FC<ITab> = ({ listItemTab, val, callback }) => {
  return (
    <Box paddingX={2}>
      <ArzSepaarTab listTabsItem={listItemTab} value={val} callback={callback} />
    </Box>
  );
};

export default TabHeader;
