import React, { FC, useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ArrowRight from '/assets/arrow-right.svg';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IStatsData } from '../../../core/model';
import { toast } from 'react-toastify';
import Skeleton from '@mui/material/Skeleton';
import CopyIcon from '/assets/copyMini.svg';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {Separator} from '@new-arzsepaar/theme-ui';

const TopSummary: FC<IStatsData> = ({ statsData, isLoading }) => {
  const { t } = useTranslation();
  const txt = (
    <Typography
      variant="medium"
      color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
    >
      {t('affiliate.dashboard.linkNotFound')}
    </Typography>
  );
  const [link, setLink] = useState(txt);
  const copyToClipboard = useCallback((text: string | undefined) => {
    if (text) {
      toast.success('Copy to clipboard');
      navigator.clipboard.writeText(text);
    }
  }, []);
  const linkButton = (
    <Button
      sx={{
        display: 'flex',
        alignItems: 'center',
        textTransform: 'lowercase',
        whiteSpace: 'nowrap',
      }}
      onClick={() =>
        copyToClipboard(
          `${import.meta.env.VITE_AUTH}ref/${statsData?.referral_link}/`
        )
      }
      variant="text"
    >
      <Typography
        sx={{
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: { xs: '200px', md: '300px',xl:'450px' },
          direction: 'rtl',
          textAlign: 'right',
        }}
        color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
        variant="smallSemiBold"
      >
        {`${import.meta.env.VITE_AUTH}ref/${statsData?.referral_link}/`}
      </Typography>
      <img
        src={CopyIcon}
        alt=""
        style={{
          width: '20px',
          height: '20px',
          opacity: 0.6,
          cursor: 'pointer',
        }}
      />
    </Button>
  );
  useEffect(() => {
    if (statsData?.referral_link) {
      setLink(linkButton);
    }
  }, [statsData?.referral_link]);
  const navigate = useNavigate();
  return (
    <Box
      display="flex"
      gap={4}
      mt={3}
      flexDirection={{ lg: 'row', xs: 'column' }}
    >
      <Box width={{ lg: 1 / 2, xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.availableWithdrawal')}>
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge">
              {isLoading || statsData?.balance === undefined ? (
                <Skeleton variant="text" animation="wave" />
              ) : (
                `${Separator(statsData?.balance)} $`
              )}
            </Typography>
            <Box>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate('/affiliate/withdrawal')}
              >
                {t('global.withdrawal')}
                <img src={ArrowRight} alt="#" style={{ width: '15px', height: '18px', marginLeft: '4px' }} />
              </Button>
            </Box>
          </Box>
        </WidgetCard>
      </Box>
      <Box width={{ lg: 1 / 2, xs: '100%' }}>
        <WidgetCard title="Referral link">
          <Box display="flex" flexDirection="column">
            <Typography variant="large" color="GrayText">
              {isLoading ? <Skeleton variant="text" animation="wave" /> : link}
            </Typography>
            <Box mt={1}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate('/affiliate/referral-links')}
              >
                {t('affiliate.dashboard.tools')}
                <img src={ArrowRight} alt="#" style={{ width: '15px', height: '18px', marginLeft: '4px' }} />
              </Button>
            </Box>
          </Box>
        </WidgetCard>
      </Box>
    </Box>
  );
};

export default TopSummary;
