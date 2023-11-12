import { SearchBox } from '@checkout/app/modules/invoice/core/styled';
import TextField from '@mui/material/TextField';
import SearchIcon from '@new-zion/assets/svg/search.svg';
import React, { FC, useState } from 'react';

type Props = {
  onWrite: (value: string) => void;
};
const Search: FC<Props> = ({ onWrite }) => {
  // ---------------------------- variables --------------------------
  const [search, setSearch] = useState<string>('');

  // ---------------------------- methods --------------------------
  const onChange = (event: React.FormEvent<HTMLDivElement>) => {
    setSearch((event.target as HTMLInputElement).value);
    onWrite((event.target as HTMLInputElement).value);
  };
  return (
    <SearchBox gap={2}>
      <TextField
        placeholder={'BTC, ETC, USDT '}
        value={search}
        onInput={onChange}
      />
      <SearchIcon />
    </SearchBox>
  );
};

export default Search;
