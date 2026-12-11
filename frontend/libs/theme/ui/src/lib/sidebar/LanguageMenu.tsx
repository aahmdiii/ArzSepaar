import {LanguageItem} from './core/style/styled';
import SvgIcon from '@mui/material/SvgIcon';
// @ts-ignore
import LanguageIcon from '@new-arzsepaar/assets/svg/translate.svg';
import Menu from '@mui/material/Menu';
import Typography from '@mui/material/Typography';
import React, { FC, useEffect, useState } from 'react';
import {ILanguageMenu} from './core/model/model';
import Box from '@mui/material/Box';
import {language} from './core/constant';
import ListItemText from '@mui/material/ListItemText';
import { useTranslation } from 'react-i18next'

export const LanguageMenu: FC<ILanguageMenu> = ({miniSidebar}) => {
  const { i18n } = useTranslation();
  const [openMenuLang, setOpenMenuLang] = useState<null | HTMLElement>(null);
  const openLanguageMenu = Boolean(openMenuLang);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  useEffect(() => {
    language.map(item => {
      if (item.value === localStorage.getItem('i18n')) {
        setSelectedLanguage(item.title);
      } else {
        setSelectedLanguage('English')
      }
    });

  }, [selectedLanguage]);

  const openListLanguage = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLOrSVGElement>
  ) => {
    setOpenMenuLang(event.currentTarget as HTMLElement);
  };
  const closeListLanguage = (e: string, title: string) => {
    setOpenMenuLang(null);
    setSelectedLanguage(title);
    i18n.changeLanguage(e);
    localStorage.setItem('i18n', e)
  };
  return (
    <Box>
      {miniSidebar ? (
        <SvgIcon
          onClick={openListLanguage}
          sx={{width: 24, height: 24, ml: 3, mt: 2}}
        >
          <LanguageIcon/>
        </SvgIcon>
      ) : (
        <Box
          onClick={openListLanguage}
          paddingLeft={3}
          mt={2}
          gap={1}
          display={'flex'}
          alignItems={'center'}
          sx={{ cursor: 'pointer' }}
        >
          <SvgIcon>
            <LanguageIcon/>
          </SvgIcon>
          <ListItemText
            disableTypography
          >
            <Typography variant="largeMedium">
              {selectedLanguage}
            </Typography>
          </ListItemText>
        </Box>
      )}
      <Menu
        anchorEl={openMenuLang}
        open={openLanguageMenu}
        onClose={closeListLanguage}
      >
        {language.map((item, index) => (
          <LanguageItem
            onClick={() => closeListLanguage(item.value, item.title)}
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
