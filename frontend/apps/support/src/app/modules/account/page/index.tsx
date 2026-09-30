import Box from '@mui/material/Box';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import { useProfileContext } from '@support/core/context/ProfileProvider';
import { useEffect, useState } from 'react';
import Card from '@support/app/modules/account/core/Card';

interface Profile {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  telegram_link: string;
}

const Account = () => {
  const { profile } = useProfileContext();
  const [allProfile, setAllProfile] = useState<Profile>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    telegram_link: ''
  });
  useEffect(() => {
    if (profile) {
      const listProfile = {
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        telegram_link: ''
      };
      listProfile.first_name = profile.first_name ? profile.first_name : '-';
      listProfile.last_name = profile.last_name ? profile.last_name : '-';
      listProfile.email = profile.email;
      listProfile.phone = profile.phone ? profile.phone : '0';
      listProfile.telegram_link = profile.telegram_link ? profile.telegram_link : '-';
      setAllProfile(listProfile);
    }
  }, [profile]);

  const title: Record<string, string> = {
    first_name: 'Your name',
    last_name: 'Your last name',
    email: 'Email',
    phone: 'Phone',
    telegram_link: 'Telegram link'
  };
  console.log(profile);
  return (
    <ArzSepaarBaseCard title="Profile" description="Here you can see your personal information" opacity="0.6">
      <Box padding="20px">
        {Object.keys(title).map((key) => {
            return (
              <Card
                key={key}
                label={title[key]}
                value={key === 'telegram_link' ? (
                  allProfile[key as keyof typeof allProfile] ? (
                    <a href={allProfile[key as keyof typeof allProfile]} target="_blank" style={{
                      cursor: 'pointer',
                      textDecoration: 'none',
                      color: '#09BA69'
                    }}
                    >{allProfile[key as keyof typeof allProfile]}</a>
                  ) : '-'
                ) : allProfile[key as keyof typeof allProfile]}
              />
            );
          }
        )}
      </Box>
    </ArzSepaarBaseCard>
  );
};

export default Account;
