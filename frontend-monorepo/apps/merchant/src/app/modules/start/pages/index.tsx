import React, { useState } from 'react';
// import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import {
  CardWithTitle,
  ZionSelect,
  ZionSwitch,
  MainContainer,
  ResultFound,
  Search,
  ZionCheckbox,
  ZionModal,
} from '@new-zion/theme-ui';
// import TextField from '@mui/material/TextField';
// import Backward from '@new-zion/assets/png/backward.png';
import { SidebarMenuList } from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';
import {  } from '@new-zion/theme-ui';

const Start = () => {
  const { t } = useTranslation();
  const [checkDropDown, setCheckedDropDown] = useState<string>('value');
  const [checkbox, setCheckbox] = useState<boolean>(false);
  const [open, setOpen] = useState(false);
  const changeSelect = (e: string) => {
    console.log(e, 'event ');
    setCheckedDropDown(e);
  };
  const changeCheckbox = (e: boolean) => {
    console.log(e, 'event ');
    setCheckbox(e);
  };
  return (
    <Box>
      <Box my="2rem">
        <Typography
          variant="medium"
          color={(theme) => (theme.palette.success as ZionColor)['100']}
        >
          Welcome To Start Page
        </Typography>
      </Box>
      <Box my="2rem">
        <Button variant="contained" color="tertiary">
          start
          {/* <SvgIcon sx={{ width: 40, height: 40, fill: 'black' }}>*/}
          <ArrowLeft />
          {/* </SvgIcon>*/}
        </Button>
      </Box>
      {/* <img src={Backward} alt={'sdvsdv'}/> */}
      {/* <WidgetCard title="Received income" image={question}>*/}
      {/*  <Typography variant="xLarge">234 $</Typography>*/}
      {/* </WidgetCard>*/}
      <Box my="2rem">
        <ZionSelect
          options={[
            { label: 'label', value: 'value' },
            { label: 'label2', value: 'value1' },
          ]}
          value={checkDropDown}
          callback={(event: string) => changeSelect(event)}
        />
      </Box>
      <Box display="flex" my="2rem">
        <ZionCheckbox
          variant={'filled'}
          callback={(event: boolean) => changeCheckbox(event)}
          label="Test"
          checked={checkbox}
        />
        <ZionCheckbox
          variant={'outlined'}
          callback={(event: boolean) => changeCheckbox(event)}
          label="Test"
          checked={checkbox}
        />
      </Box>
      <Box my={'2rem'}>
        <ResultFound applyLoading={false} totalCount={50} />
      </Box>
      <Box display="flex" gap={1} my={'2rem'}>
        <ZionSwitch label="label" callback={(e) => console.log(e)} />
        <ZionSwitch label="label" callback={(e) => console.log(e)} />
        <ZionSwitch label="label" callback={(e) => console.log(e)} />
        <ZionSwitch
          label="label"
          callback={(e) => console.log(e)}
          checked
          disabled
        />
      </Box>
      <Box my="2rem">
        <Search placeholder="search" />
      </Box>
      <Box my="2rem">
        <MainContainer>hi</MainContainer>
      </Box>
      <Box my="2rem">{t('global.welcome')}</Box>
      <Box my="2rem">
        <CardWithTitle
          title="Create payment link"
          label="button"
          explain="Here you can create a payment link and share it with your customer. This can be used in case they didn't pay enough by using regular payment tools."
          helper="How to create payment link?"
          isImage
        />
      </Box>
      <SidebarMenuList />
      <Button onClick={() => setOpen(true)}>open modal</Button>
      <ZionModal
        setOpen={setOpen}
        open={open}
        title="Attention!"
        explanation="You are going to remove your link. This actin can not be undone."
        maxWidth="390px"
      >
        <Box>
          <ZionSwitch label="label" callback={(e) => console.log(e)} />
        </Box>
      </ZionModal>
    </Box>
  );
};

export default Start;
