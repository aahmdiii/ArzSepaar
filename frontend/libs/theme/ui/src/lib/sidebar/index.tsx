import React, {FC, useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-arzsepaar/assets/svg/chevron-double-left.svg';
import ArrowRight from '@new-arzsepaar/assets/svg/chevron-double-right.svg';
import {HeaderMenu} from './HeaderMenu';
import IconClose from '@new-arzsepaar/assets/svg/close-menu.svg';
import {UserShopSelect} from './UserShopSelect';
import {LogoSidebar, ScrollbarStyle, SidebarContent,} from './core/style/styled';
import {LanguageMenu} from './LanguageMenu';
import LogoutIcon from '@new-arzsepaar/assets/svg/logout-outline.svg';
import SidebarMenuItem from './SidebarMenuItem';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router-dom';
import {INavItem} from './core/model/model';
import Link from '@mui/material/Link';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import logo from '@new-arzsepaar/assets/png/logo.png';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';

export interface ISidebar {
  sidebarBottom?: INavItem[];
  sidebarTop: INavItem[];
  isShowWidget?: boolean;
  onActionWidget?: (event: boolean) => void;
  shopName?: string;
  onChangeSize: (isMini: boolean) => void;
  isTopScroll?: boolean;
  logoutUrl: string;
  linkDoc?:string;
  imageDoc?: string;
  logoutAction?: () => void;
  kycIcon?: string;
  profile?: string;
  auth?: string
}

const Sidebar: FC<ISidebar> = ({
  sidebarBottom,
  sidebarTop,
  isShowWidget = false,
  onActionWidget,
  shopName,
  onChangeSize,
  isTopScroll = false,
  logoutUrl,
  logoutAction,
  linkDoc,
  imageDoc,
  kycIcon,
  profile,
  auth
}) => {
  const history = useNavigate();
  const { t } = useTranslation();
  const [isOpenSidebar, setIsOpenSidebar] = useState<boolean>(false);
  const [isMiniSidebar, setIsMiniSidebar] = useState<boolean>(false);
  const [isKyc, setIsKyc] = useState(true);
  const [isModalKyc, setIsModalKyc] = useState<boolean>();

  useEffect(() => {
    setIsKyc(profile !== 'APPROVED');
  }, [profile]);
  const openNavbar = () => {
    setIsOpenSidebar(!isOpenSidebar);
    setIsMiniSidebar(false);
  };
  const minimizeSidebar = (event: boolean) => {
    setIsMiniSidebar(!event);
    onChangeSize(!event);
  };

  useEffect(() => {
    setIsOpenSidebar(false);
  }, [history]);

  return (
    <>
      <HeaderMenu callback={() => openNavbar()} />
      <SidebarContent
        isMiniSidebar={isMiniSidebar}
        isOpenSidebar={isOpenSidebar}
      >
        <ScrollbarStyle paddingLeft={3} isTopScroll={isTopScroll}>
          <LogoSidebar isTopScroll={true}>
            <Box display="flex" justifyContent="flex-start" alignItems="flex-start" width="100%">
              <Box
                component="img"
                src={logo}
                alt="ArzSepaar"
                sx={{
                  display: 'block',
                  height: isMiniSidebar ? 28 : 32,
                  width: isMiniSidebar ? 36 : 'auto',
                  maxWidth: '100%',
                  objectFit: isMiniSidebar ? 'cover' : 'contain',
                  objectPosition: 'left top',
                }}
              />
              <SvgIcon
                sx={{ display: { xs: 'block', md: 'none' }, marginRight: 4 }}
                onClick={() => setIsOpenSidebar(!isOpenSidebar)}
              >
                <IconClose />
              </SvgIcon>
            </Box>
          </LogoSidebar>
          <Box>
            <SidebarMenuItem menuItem={sidebarTop} />
          </Box>
          <Box pt={1}>
            <Link
              underline="none"
              href={logoutUrl}
              onClick={logoutAction}
              sx={{ display: 'flex', alignItems: 'center' }}
              color={theme => theme.palette.primary.light}>
              <SvgIcon sx={{ mb: 1 }}>
                <LogoutIcon />
              </SvgIcon>
              <Link
                color={theme => theme.palette.primary.light}
                underline="none"
                href={logoutUrl}
                paddingLeft={1.5}
                onClick={logoutAction}
              >
                <ListItemText
                  disableTypography
                >
                  <Typography variant="largeMedium">
                    {t('sidebar.logout')}
                  </Typography>
                </ListItemText>
              </Link>
            </Link>
          </Box>
        </ScrollbarStyle>
        <Box>
          {sidebarBottom && (
            <Box paddingRight={0}>
              {!isMiniSidebar && <Divider/>}
              {isShowWidget && onActionWidget !== undefined && (
                <Box
                  paddingX={3}
                  onClick={() => onActionWidget(false)}
                >
                  <UserShopSelect
                    shopName={shopName as string}
                    isShow={isMiniSidebar}
                    isMoreOne={true}
                    isShopWidget={true}
                  />
                </Box>
              )}
              {
                onActionWidget !== undefined && (
                  <Link color={'unset'} href={linkDoc} target={'_blank'} underline={'none'}>
                    <Box
                      paddingX={3}
                      mb={2}
                    >
                      <UserShopSelect
                        isShopWidget={false}
                        shopName={shopName as string}
                        isShow={isMiniSidebar}
                        isMoreOne={true}
                        linkDoc={linkDoc}
                        imageDoc={imageDoc}
                      />
                    </Box>
                  </Link>
                )
              }
              {
                isModalKyc && (
                  <ArzSepaarModal
                    setIsOpen={setIsModalKyc}
                    isOpen={isModalKyc}
                    maxWidth="350px"
                    style={{left: '50px',top: '60%', transform: 'translateY(-10%)'}}
                  >
                    <Box display="flex" flexDirection="column">
                      <Typography variant="regularBold">
                        {t('sidebar.notVerified')}
                      </Typography>
                      <Typography
                        variant="xxSmallMedium"
                        marginTop="10px"
                        color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
                        sx={{opacity: '0.6'}}
                      >
                        {t('sidebar.toAccessAllTheFeatures')}<br />
                        <br />
                        {t('sidebar.pleaseFollow')}
                        <a href={`${auth}kyc/`}>
                          &nbsp;https://auth.arzsepaar.com/kyc/
                        </a>
                      </Typography>
                    </Box>
                  </ArzSepaarModal>
                )
              }
              <Divider/>
              <Box paddingLeft={3}>
                <SidebarMenuItem menuItem={sidebarBottom} />
              </Box>
            </Box>
          )}
          <Box>
            <Divider/>
            {sidebarBottom && onActionWidget !== undefined && <LanguageMenu miniSidebar={isMiniSidebar} />}
            <Box
              display="flex"
              justifyContent="space-between"
              paddingRight={2}
              paddingLeft={3}
              paddingY={2}
              flexDirection={isMiniSidebar ? 'column' : 'row'}
            >
              <Box>
                {!isMiniSidebar && (
                  <Typography noWrap={true}>
                    ArzSepaar
                  </Typography>
                )}
              </Box>
              <Box
                display={{ xs: 'none', md: 'block' }}
                onClick={() => minimizeSidebar(isMiniSidebar)}
              >
                <SvgIcon>
                  {isMiniSidebar ? <ArrowRight /> : <ArrowLeft />}
                </SvgIcon>
              </Box>
            </Box>
          </Box>
        </Box>
      </SidebarContent>
    </>
  );
};

export default Sidebar;
