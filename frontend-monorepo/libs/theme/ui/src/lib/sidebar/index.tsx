import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-zion/assets/svg/chevron-double-left.svg';
import ArrowRight from '@new-zion/assets/svg/chevron-double-right.svg';
import { HeaderMenu } from './HeaderMenu';
import IconClose from '@new-zion/assets/svg/close-menu.svg';
import { UserShopSelect } from './UserShopSelect';
import {LogoSidebar, ScrollbarStyle, SidebarContent} from './core/style/styled';
import { LanguageMenu } from './LanguageMenu';
import LogoutIcon from '@new-zion/assets/svg/logout-outline.svg';
import SidebarMenuItem from './SidebarMenuItem';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { INavItem } from './core/model/model';
import Link from '@mui/material/Link';

export interface ISidebar {
  sidebarBottom?: INavItem[];
  sidebarTop: INavItem[];
  isShowWidget?: boolean;
  onActionWidget?: (event: boolean) => void;
  shopName?: string;
  onChangeSize: (isMini: boolean) => void;
  isTopScroll?: boolean
}

const Sidebar: FC<ISidebar> = ({
  sidebarBottom,
  sidebarTop,
  isShowWidget = false,
  onActionWidget,
  shopName,
  onChangeSize,
  isTopScroll = false
}) => {
  const history = useNavigate();
  const { t } = useTranslation();
  const [isOpenSidebar, setIsOpenSidebar] = useState<boolean>(false);
  const [isMiniSidebar, setIsMiniSidebar] = useState<boolean>(false);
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
        <ScrollbarStyle
          paddingLeft={3}
          isTopScroll={isTopScroll}
        >
          <LogoSidebar isTopScroll={true}>
            <Box display="flex" justifyContent="space-between" width='100%'>
              <Typography
                variant={isMiniSidebar ? 'medium' : 'xxLargeMedium'}
                fontWeight={800}
              >
                Zion
              </Typography>
              <SvgIcon
                sx={{ display: { xs: 'block', md: 'none' }, marginRight: 4 }}
                onClick={() => setIsOpenSidebar(!isOpenSidebar)}
              >
                <IconClose />
              </SvgIcon>
            </Box>
          </LogoSidebar>
          <Box paddingTop={isTopScroll ? 7 : 0}>
            <SidebarMenuItem menuItem={sidebarTop} />
          </Box>
        </ScrollbarStyle>
        <Box>
          {sidebarBottom && (
            <Box paddingLeft={3} paddingRight={0}>
              {isShowWidget && onActionWidget !== undefined && (
                <Box
                  paddingTop={2}
                  paddingLeft={0}
                  paddingRight={3}
                  onClick={() => onActionWidget(false)}
                >
                  <UserShopSelect
                    shopName={shopName as string}
                    isShow={isMiniSidebar}
                    isMoreOne={true}
                  />
                </Box>
              )}
              <Box paddingTop={3}>
                <SidebarMenuItem menuItem={sidebarBottom} />
              </Box>
            </Box>
          )}
          <Box>
            {sidebarBottom && <LanguageMenu miniSidebar={isMiniSidebar} />}
            <Box
              display="flex"
              justifyContent="space-between"
              paddingRight={2}
              paddingLeft={3}
              paddingY={2}
              flexDirection={isMiniSidebar ? 'column' : 'row'}
            >
              <Box>
                {isMiniSidebar ? (
                  <Link
                    underline="none"
                    href="https://dev-zion-auth.devastation.ru/logout/"
                    color="tertiary.100"
                  >
                    <SvgIcon sx={{ mb: 1 }}>
                      <LogoutIcon />
                    </SvgIcon>
                  </Link>
                ) : (
                  <Link
                    underline="none"
                    href="https://dev-zion-auth.devastation.ru/logout/"
                    color="tertiary.100"
                  >
                    {t('sidebar.logout')}
                  </Link>
                )}
              </Box>
              <Box
                display={{ xs: 'none', lg: 'block' }}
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
