import Divider from '@mui/material/Divider';
import {ButtonLanguage, LanguageItem} from './core/style/styled';
import SvgIcon from '@mui/material/SvgIcon';
// @ts-ignore
import LanguageIcon from '@new-zion/assets/svg/language.svg';
import Menu from '@mui/material/Menu';
import Typography from '@mui/material/Typography';
import React, {FC, useState} from 'react';
import {ILanguageMenu} from './core/model/model';
import Box from '@mui/material/Box';
import {language} from './core/constant';

export const LanguageMenu: FC<ILanguageMenu> = ({miniSidebar}) => {
  const [openMenuLang, setOpenMenuLang] = useState<null | HTMLElement>(null);
  const openLanguageMenu = Boolean(openMenuLang);
  const openListLanguage = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLOrSVGElement>
  ) => {
    setOpenMenuLang(event.currentTarget as HTMLElement);
  };
  const closeListLanguage = (e: string) => {
    setOpenMenuLang(null);
    console.log(e, 'target lang');
  };
  return (
    <Box>
      <Divider/>
      {miniSidebar ? (
        <SvgIcon
          onClick={openListLanguage}
          sx={{width: 24, height: 24, ml: 3, mt: 2}}
        >
          <LanguageIcon/>
        </SvgIcon>
      ) : (
        <ButtonLanguage onClick={openListLanguage}>English</ButtonLanguage>
      )}
      <Menu
        anchorEl={openMenuLang}
        open={openLanguageMenu}
        onClose={closeListLanguage}
      >
        {language.map((item, index) => (
          <LanguageItem
            onClick={() => closeListLanguage(item.value)}
            key={index}
          >
            <SvgIcon width={20} height={20}>
              {item.icon}
            </SvgIcon>
            <Typography
              variant="smallBold"
              sx={{textTransform: 'capitalize'}}
            >
              {item.value}
            </Typography>
          </LanguageItem>
        ))}
      </Menu>
    </Box>
  );
};
