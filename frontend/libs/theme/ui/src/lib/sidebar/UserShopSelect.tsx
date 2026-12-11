  import Box from '@mui/material/Box';
  import Typography from '@mui/material/Typography';
  import { FC } from 'react';
  import { IUserShopSelect } from './core/model/model';
  import {UserShopContainer, WidgetIconContent} from './core/style/styled';
  import { useTranslation } from 'react-i18next';
  import ShopIcon from '@new-arzsepaar/assets/png/shop_icon.png';
  // import OutletIcon from '@new-arzsepaar/assets/png/api.png';
  import Link from '@mui/material/Link';

  export const UserShopSelect: FC<IUserShopSelect> = ({
    shopName,
    isShow,
    isMoreOne,
    isShopWidget,
    linkDoc,
    imageDoc,
    kycIcon,
    isKyc
  }) => {
    const { t } = useTranslation();
    return (
      <UserShopContainer
        isMiniSidebar={isShow}
        isMoreOne={isMoreOne}
        padding={1}
        borderRadius={2}
        marginTop={2}
        gap={2}
      >
        <WidgetIconContent isShopWidget={isShopWidget}>
          <img
            src={isShopWidget ? ShopIcon : isKyc ? kycIcon : imageDoc}
            alt=""
            width={40}
            height={40}
            style={{ padding: isShopWidget ? '0px' : '5px' }}
          />
        </WidgetIconContent>
        {isShopWidget ? (
          <Box display="flex" flexDirection="column">
            <Typography variant="smallMediumBold" noWrap={true}>
              {shopName}
            </Typography>
            <Typography color="success.main" variant="xxSmallMedium" noWrap={true}>
              {t('sidebar.switchShop')}
            </Typography>
          </Box>
        ) : isKyc ? (
          <Box display="flex" flexDirection="column">
            <Typography variant="smallMediumBold" noWrap={true}>
              {isKyc && <Typography variant="smallBold" color="error">{t('sidebar.notVerified')}</Typography>}
            </Typography>
          </Box>
          ) : (
          <Link color={'unset'} href={linkDoc} target={'_blank'} underline={'none'}>
            <Box display="flex" flexDirection="column">
              <Typography variant="smallMediumBold" noWrap={true}>
                {t('start.apiDocumentation')}
              </Typography>
            </Box>
          </Link>
        )
        }
      </UserShopContainer>
    );
  };
