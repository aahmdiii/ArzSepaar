import {styled} from '@mui/material/styles';
import ListItemIcon from '@mui/material/ListItemIcon';
import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem/MenuItem';
import {IBoxSidebarLogo, StyledPropsSidebarContent, StyledPropsWidgetShop, StylePropsUserShop} from '../model/model';

export const StyledNavItemIcon = styled(ListItemIcon)({
  minWidth: 40,
  width: 22,
  height: 22,
  color: 'inherit',
  display: 'flex',
});

export const UserShopContainer = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isMiniSidebar' && prop !== 'isMoreOne',
})<StylePropsUserShop>(({ theme, isMiniSidebar, isMoreOne }) => ({
  backgroundColor: theme.palette.secondary.main,
  display: isMoreOne ? 'flex' : 'none',
  alignItems: 'center',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
  width: isMiniSidebar ? '0' : '250px',
  transition: '0.3s all ease-out',
  opacity: isMiniSidebar ? '0' : 1,
  cursor: 'pointer',
  ':hover': {
    boxShadow: `0 0 1px 1px ${(theme.palette.secondary as ArzSepaarColor)['600']}`,
  },
}));

export const SidebarContent = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isMiniSidebar' && prop !== 'isOpenSidebar',
})<StyledPropsSidebarContent>(({ theme, isMiniSidebar, isOpenSidebar }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  flexDirection: 'column',
  borderRight: '1px solid',
  left: 0,
  top: 0,
  borderColor: (theme.palette.secondary as ArzSepaarColor)[600],
  position: 'fixed',
  height: '100vh',
  width: '100%',
  overflowY: 'auto',
  overflowX: 'hidden',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['300'],
  transition: '0.5s all ease-in-out',
  zIndex: 99,
  '&::-webkit-scrollbar': {
    width: '2px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.primary.main,
    borderRadius: '8px',
  },
  [theme.breakpoints.up('md')]: {
    width: isMiniSidebar ? 61 : 320,
    left: '0 !important',
  },
  [theme.breakpoints.up('xs')]: {
    left: isOpenSidebar ? '0' : '-100%',
  },
}));
export const WidgetIconContent = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isShopWidget',
})<StyledPropsWidgetShop>(({ theme, isShopWidget }) => ({
  display: 'flex',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)[600],
  borderRadius: '8px',
  backgroundColor: isShopWidget ? 'white' : '#454748',
}));


export const ButtonLanguage = styled(Button)(({ theme }) => ({
  padding: 0,
  marginLeft: 18,
  border: '1px solid',
  borderColor: (theme.palette.success as ArzSepaarColor)[600],
  color: (theme.palette.success as ArzSepaarColor)[400],
}));

export const LanguageItem = styled(MenuItem)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  padding: 10,
  cursor: 'pointer',
}));

export const ScrollbarStyle = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isTopScroll'
})<IBoxSidebarLogo>(() => ({
  paddingRight: 0,
  paddingTop: 0,
}));

export const LogoSidebar = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isTopScroll'
})<IBoxSidebarLogo>(({theme, isTopScroll}) => ({
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['300'],
  zIndex: 99,
  display: 'flex',
  justifyContent: 'flex-start',
  paddingTop: 16,
  paddingBottom: 8,
}));
