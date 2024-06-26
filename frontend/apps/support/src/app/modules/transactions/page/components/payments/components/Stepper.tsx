import { FC } from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import moment from 'moment';
import Typography from '@mui/material/Typography';

type ProssessStepperProp = {
  listTime: { label: string; value: any }[];
};

const ProssessStepper: FC<ProssessStepperProp> = ({ listTime }) => {
  const list = listTime?.filter((e) => e.value != null) || [];

  return (
    <Box sx={{ width: '100%' }}>
      <Stepper activeStep={list.length} alternativeLabel>
        {list
          .sort((a, b) => Date.parse(a.value) - Date.parse(b.value))
          .map((item) => (
            <Step key={item.label}>
              <StepLabel>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    fontSize: '12px',
                  }}
                >
                  <Box>
                    <Typography textTransform={'capitalize'}>{item.label.toLowerCase()}</Typography>
                  </Box>
                  <Box>
                    {moment(new Date(item.value).toISOString()).format(
                      'D MMM YYYY, hh:mma'
                    )}
                  </Box>
                </Box>
              </StepLabel>
            </Step>
          ))}
      </Stepper>
    </Box>
  );
};

export default ProssessStepper;
