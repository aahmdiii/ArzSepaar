import React, { useState, FC } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@new-arzsepaar/assets/svg/search.svg';
import SvgIcon from '@mui/material/SvgIcon';
import { StyledContainer, StyledTextField } from './styled';
import { ISearchProp } from './model';

const Search: FC<ISearchProp> = ({ placeholder, filterBySearch }) => {
  const [searchValue] = useState();
  return (
    <StyledContainer>
      <StyledTextField
        InputProps={{
          startAdornment: (
            <InputAdornment position="end">
              <SvgIcon>
                <SearchIcon />
              </SvgIcon>
            </InputAdornment>
          ),
        }}
        placeholder={placeholder}
        onChange={(event) => filterBySearch(event.target.value)}
        value={searchValue}
      />
    </StyledContainer>
  );
};

Search.displayName = 'Search';
export default Search;
