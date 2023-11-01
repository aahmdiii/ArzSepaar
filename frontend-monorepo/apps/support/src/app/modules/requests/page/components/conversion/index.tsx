import {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import {IConversion} from '../../../core/model';
import {requestApi} from '../../../core/service';
import {useMutation} from '@tanstack/react-query';

const Conversion = () => {
  const [conversionsData, setConversionsData] = useState<IConversion[] | undefined>();
  const {
    mutate: getConversions,
    data,
  } = useMutation(requestApi.useConversionApi);
  useEffect(() => {
    getConversions({});
  }, [])
  useEffect(() => {
    setConversionsData(data?.data?.results);
  }, [data]);
  return (
    <Box>
      <FilterSection/>
      <TableSection listConversion={conversionsData}/>
    </Box>
  );
}

export default Conversion;
