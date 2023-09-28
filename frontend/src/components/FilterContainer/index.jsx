import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
  Menu,
  MenuItem,
  Button,
  IconButton,
  useMediaQuery, CircularProgress,
} from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import PropTypes from 'prop-types';
import { ReactComponent as ExportIcon } from '../../media/svg/green-download.svg';
import ExportExcel from '../ExportExcel';
import ExportPdf from '../ExportPdf';
import { ReactComponent as IconClose } from '../../media/svg/close-menu.svg';
import colors from '../../helpers/colors';

const StyledResult = styled('div')({
  backgroundColor: '#D9F99D',
  color: '#65A30D',
  padding: '4px 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
});
export default function FilterContainer({
  children,
  url,
  fileNme,
  dataExportExcel,
  dataExportPdf,
  closeFilter,
  totalCount,
  isLoadingExcel,
  dataForDownload,
  dataForDownloadPdf,
  isLoadingPdf,
  applyLoading,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [openMenu, setOpenMenu] = useState(null);

  const openExport = (event) => {
    setOpenMenu(event.currentTarget);
  };

  const closeExport = () => {
    setOpenMenu(null);
  };

  return (
    <div>
      <Accordion sx={{
        boxShadow: '0 0 0',
        borderWidth: '0 0 1px 0',
        borderColor: '#e5e7eb',
        borderStyle: 'solid',
        color: '#65b567',
        padding: '0 5px',
      }}
      >
        <AccordionSummary
          aria-controls="panel1a-content"
          id="panel1a-header"
        >
          <Typography variant="smallMediumSemiBold">{t('global.openFilter')}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {children}
          <Box
            sx={{
              display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center',
            }}
          >
            <div>
              <Box style={{ display: 'flex' }} gap={1}>
                <Button variant="outlined" onClick={url} id="apply" disabled={applyLoading}>
                  {
                    applyLoading
                      ? (
                        <CircularProgress color="inherit" size={25} />
                      ) : (
                        <Typography variant="smallMedium">{t('global.apply')}</Typography>
                      )
                  }
                </Button>
                <Button variant="text" onClick={openExport} style={{ border: 'none' }}>
                  {t('global.export')}
                  <ExportIcon />
                </Button>
                <Menu
                  anchorEl={openMenu}
                  open={Boolean(openMenu)}
                  onClose={closeExport}
                >
                  <MenuItem>
                    <ExportExcel
                      fileName={fileNme}
                      clickForDownload={() => dataExportExcel()}
                      dataForDownload={dataForDownload}
                      loadingDownload={isLoadingExcel}
                      apply={url}
                    />
                  </MenuItem>
                  <MenuItem>
                    <ExportPdf
                      fileName={fileNme}
                      clickForDownload={() => dataExportPdf()}
                      dataForDownload={dataForDownloadPdf}
                      loadingDownload={isLoadingPdf}
                      apply={url}
                    />
                  </MenuItem>
                </Menu>
              </Box>
            </div>
            <StyledResult sx={{ display: isMobile ? 'none' : 'flex', marginTop: '20px' }}>
              <Typography variant="xxSmallSemiBold">
                {t('global.resultFound')}
              </Typography>
              &nbsp;
              {
                applyLoading
                  ? <CircularProgress color="inherit" size={15} />
                  : <Typography variant="xxSmallSemiBold">{totalCount}</Typography>
              }
              <IconButton disableRipple onClick={closeFilter} sx={{ padding: '2px 0' }}>
                <IconClose width="15px" fill={colors.green800} style={{ marginLeft: '2px' }} />
              </IconButton>
            </StyledResult>
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
}

FilterContainer.propTypes = {
  children: PropTypes.oneOfType([PropTypes.any]).isRequired,
};

FilterContainer.defaultProp = {
  children: null,
};
