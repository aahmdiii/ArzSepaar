import {ArzSepaarTab} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import React, {FC} from 'react';
import {listTabsItem} from '@merchant/app/modules/account/core/constant';
import {IListTabsItem} from '@merchant/app/modules/account/core/model';


export interface  ITab{
  listItemTab: IListTabsItem[],
  val: string,
  callback: (newValue: string) => void
}


const TabHeader:FC<ITab> = ({ listItemTab, val, callback }) => {
  return (
    <Box paddingX={2}>
      <ArzSepaarTab listTabsItem={listTabsItem} value={val} callback={callback} />
    </Box>
  )
}


export default TabHeader;
