import React from 'react';
import {
  Box,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { IoMdSearch } from 'react-icons/io';

export default function Header({ title }) {
  return (
    <Box padding="20px" display="flex" alignItems="center" justifyContent="space-between">
      <Typography variant="xLarge" color="grayText.primary">
        {title}
      </Typography>
      <Box
        marginTop="10px"
        borderRadius="8px"
        sx={{
          backgroundColor: 'baGray.main',
          width: '30%',
        }}
      >
        <TextField
          disabled
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IoMdSearch
                  style={{
                    fontSize: '22px',
                    fontWeight: '600',
                    color: 'grayText.alpha',
                  }}
                />
              </InputAdornment>
            ),
          }}
          placeholder="Search"
        />
      </Box>
    </Box>
  );
}
