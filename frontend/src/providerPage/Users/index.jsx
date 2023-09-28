import React, { useState } from 'react';
import {
  Box, Divider,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { IoMdSearch } from 'react-icons/io';
import { ContentPage } from '../../components/Content';
import Filter from './Filter';
import UserTable from './UserTable';
import UserDetails from './UserDetails';

const list = [
  {
    a: 'parisa',
    b: 'parisa',
    c: 'parisa',
    d: 'parisa',
    e: 'parisa',
  },
];

export default function Users() {
  const [open, setOpen] = useState(false);
  const page = () => {
    if (open) {
      return <UserDetails />;
    }
    return (
      <ContentPage>
        <Box padding="20px" display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="xLarge" color="grayText.primary">
            Shops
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
        <Divider />
        <Filter />
        <UserTable setOpen={setOpen} list={list} />
      </ContentPage>
    );
  };
  return (
    page()
  );
}
