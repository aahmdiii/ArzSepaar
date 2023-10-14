import React, { useState } from 'react';
// import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import Question from '@new-zion/assets/svg/question.svg?url';
import {
  ZionBaseCard,
  MainContainer,
  ResultSearch,
  Search,
  ZionCheckbox,
  ZionTab,
  ZionModal,
  WidgetCard,
  ZionSelect,
  ZionSwitch, SuccessAlert,
} from '@new-zion/theme-ui';
// import TextField from '@mui/material/TextField';
// import Backward from '@new-zion/assets/png/backward.png';
import { useTranslation } from 'react-i18next';
import {toastShowMessage} from '@merchant/src/core/helper/toast';

const Start = () => {
  const { t } = useTranslation();
  const [checkDropDown, setCheckedDropDown] = useState<string>('value');
  const [checkbox, setCheckbox] = useState<boolean>(false);
  const [toggleSwitch, setToggleSwitch] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const changeSelect = (e: string) => {
    console.log(e, 'event ');
    setCheckedDropDown(e);
  };
  const changeCheckbox = (e: boolean) => {
    console.log(e, 'event ');
    setCheckbox(e);
  };
  const [tabValue, setTabValue] = useState<string>('one');

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setTabValue(newValue);
  };

  const errorHandler = (isStatus: boolean) => {
    toastShowMessage('message', isStatus);
  }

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
      <WidgetCard title="Received income" image={Question}>
        <Typography variant="xLarge">234 $</Typography>
      </WidgetCard>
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
          isChecked={checkbox}
        />
        <ZionCheckbox
          variant={'outlined'}
          callback={(event: boolean) => changeCheckbox(event)}
          label="Test"
          isChecked={checkbox}
        />
      </Box>
      <Box my={'2rem'}>
        <ResultSearch isLoading={false} totalCount={50} />
      </Box>
      <Box display="flex" gap={1} my={'2rem'}>
        <ZionSwitch
          isChecked={toggleSwitch}
          isDisabled={false}
          label="label"
          callback={(e) => setToggleSwitch(e)}
        />
        <ZionSwitch
          isChecked={false}
          isDisabled={true}
          label="label"
          callback={(e) => console.log(e)}
        />
        <ZionSwitch
          isChecked
          isDisabled={true}
          label="label"
          callback={(e) => console.log(e)}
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
        <ZionBaseCard
          title="Create payment link"
          labelButton="button"
          description="Here you can create a payment link and share it with your customer. This can be used in case they didn't pay enough by using regular payment tools."
          moreDescription="How to create payment link?"
          isImage={false}
        />
      </Box>
      <Button onClick={() => setIsOpen(true)}>open modal</Button>
      <ZionModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        title="Attention!"
        description="You are going to remove your link. This actin can not be undone."
        maxWidth="390px"
      >
        <Box>
          <ZionSwitch
            label="label"
            callback={(e) => setToggleSwitch(e)}
            isDisabled={false}
            isChecked={toggleSwitch}
          />
        </Box>
      </ZionModal>
      <ZionTab
        listTabsItem={['one', 'two', 'three']}
        value={tabValue}
        callback={handleTabChange}
      />
      <Button onClick={() => errorHandler(false)}>Error</Button>
      <Button onClick={() => errorHandler(true)}>Success</Button>
      <SuccessAlert>
        Success Alert
      </SuccessAlert>
    </Box>
  );
};

export default Start;
