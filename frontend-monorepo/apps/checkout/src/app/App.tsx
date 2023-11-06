import { Outlet } from 'react-router-dom';

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { DateInput, DatePicker } from '@new-zion/theme-ui';
import React, { useState } from 'react';

type StateType = {
  color?: string;
  startDate: Date;
  key: string;
  endDate: Date;
};

const App = () => {
  const [state, setState] = useState<StateType[]>([
    {
      startDate: new Date('2022-01-01T00:00:00.000Z'),
      endDate: new Date('2023-11-06T00:00:00.000Z'),
      key: 'selection',
      color: 'green',
    },
  ]);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  return (
    <Container>
      <Box>
        <Box marginLeft="20px" marginTop="16px">
          <DateInput setShow={setIsOpen} state={state} />
        </Box>
        <Box>
          <DatePicker
            isOpen={isOpen}
            setModalOpen={setIsOpen}
            state={state}
            setState={setState}
            onAccept={() => console.log('accept')}
            hasDatePicker
            hasDateRange
            onCloseModal={() => console.log('close')}
          />
        </Box>
      </Box>
      <Outlet />
    </Container>
  );
};

export default App;
