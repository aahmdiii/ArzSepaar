import React, { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
  Menu,
  MenuItem,
  Button,
} from '@mui/material';
import PropTypes from 'prop-types';
import { ReactComponent as ExportIcon } from '../../media/svg/green-download.svg';
import ExportExcel from '../ExportExcel';
import ExportPdf from '../ExportPdf';

export default function FilterContainer({
  children,
  url,
  fileNme,
  dataExport,
}) {
  const [anchorEl, setAnchorEl] = useState(null);

  const openExport = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const closeExport = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      <Accordion sx={{
        boxShadow: '0 0 0', borderWidth: '0 0 1px 0', borderColor: '#e5e7eb', borderStyle: 'solid', color: '#65b567',
      }}
      >
        <AccordionSummary
          aria-controls="panel1a-content"
          id="panel1a-header"
        >
          <Typography variant="smallMediumSemiBold">Open Filter</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {children}
          <Box
            sx={{
              display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex' }}>
                <Button variant="outlined" onClick={url}>
                  <Typography variant="smallMedium">Apply</Typography>
                </Button>
                <Button variant="text" onClick={openExport} style={{ border: 'none' }}>
                  Export
                  <ExportIcon />
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={closeExport}
                >
                  <MenuItem onClick={closeExport}>
                    <ExportExcel fileName={fileNme} clickForDownload={dataExport} />
                  </MenuItem>
                  <MenuItem onClick={closeExport}>
                    <ExportPdf fileName={fileNme} clickForDownload={dataExport} />
                  </MenuItem>
                </Menu>
              </div>
            </div>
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
