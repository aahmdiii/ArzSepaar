import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Typography,
} from '@mui/material';
import { ContentPage } from '../../../../components/Content';
import ToggleSwitch from '../../../../components/ToggleSwitch';
import { IMG } from '../../../../helpers/images';

const styleForOption = {
  display: 'flex',
  flexFlow: 'row nowrap',
  justifyContent: 'start',
  alignItems: 'center',
  minWidth: '60px',
  padding: '10px',
  border: '1px solid #e7e5e4',
  margin: '5px',
  borderRadius: '8px',
  whiteSpace: 'nowrap',
  userSelect: 'none',
  cursor: 'pointer',
  height: '50px',
};

const styleForOptionWrapper = {
  display: 'flex',
  flexFlow: 'row wrap',
  justifyContent: 'start',
  marginTop: '15px',
  minHeight: '60px',
  transitionDuration: '200ms',
};

const disabler = {
  overflow: 'hidden',
  height: '0',
  minHeight: '0',
  transitionDuration: '200ms',
};

function ItemCoin({
  list, coin, changeStatusCoin,
}) {
  const [cList, setCList] = useState(list);
  return (
    <Button
      variant="outlined"
      colorText="black"
      sx={{
        ...styleForOption,
        border: cList[coin].active === true ? '2px solid #65b567' : '1px solid #e7e5e4',
        filter: cList[coin].active === true ? '' : 'grayscale(100%)',
        '&:hover': {
          border: cList[coin].active ? '2px solid #65b567' : '1px solid #e7e5e4',
        },
      }}
      key={cList[coin].currency_id}
      id={cList[coin].currency_name}
      onClick={() => {
        const data = {
          [coin]: {
            active: !cList[coin].active,
          },
        };
        setCList(() => [...cList, data]);
        changeStatusCoin();
      }}
    >
      <img
        style={{ marginRight: '5px', width: '24px' }}
        src={IMG[cList[coin].currency_name]}
        alt={IMG[cList[coin].currency_name]}
      />
      <Typography width="fit-content">{cList[coin].currency_name}</Typography>
    </Button>
  );
}

export default function ConfigContainer({
  title, list, changeCoinStatus,
}) {
  const [sectionStatus, setStatus] = useState(true);
  const [cList, setCList] = useState(list);
  const { t } = useTranslation();

  if (!cList) return;
  // eslint-disable-next-line consistent-return
  return (
    <ContentPage style={{ padding: '20px', margin: '20px 0', opacity: '1' }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb="15px" sx={{ flexFlow: 'row nowrap' }}>
        <Typography variant="xLarge" color="grayText.primary" letterSpacing="0" sx={{ marginBottom: '10px' }}>
          {title}
        </Typography>
        <Box display="flex" alignItems="center">
          <Box margin="0 15px">
            {sectionStatus === true
              ? <Typography style={{ color: 'gray' }}>{t('setting.on')}</Typography>
              : <Typography style={{ color: 'gray' }}>{t('setting.off')}</Typography>}
          </Box>
          <ToggleSwitch
            id={`${title}-status-switch`}
            checked={sectionStatus}
            item={sectionStatus}
            onClick={() => setStatus(!sectionStatus)}
          />
        </Box>
      </Box>
      <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px' }} />
      <Box
        // className={`${(sectionStatus === false ? styles.disabler : '')}`}
        sx={{ ...styleForOptionWrapper, ...(sectionStatus === false ? disabler : '') }}
      >
        {
          cList.length > 1 && Object.keys(cList).map((coin) => (
            <ItemCoin
              list={cList}
              coin={coin}
              setList={setCList}
              changeStatusCoin={() => changeCoinStatus(cList[coin].active, cList[coin].id)}
            />
          ))
        }
      </Box>
    </ContentPage>
  );
}
