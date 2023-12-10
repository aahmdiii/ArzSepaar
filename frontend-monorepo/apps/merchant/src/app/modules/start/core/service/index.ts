import apiService from '@merchant/core/services';

type Contact = {
  inputValue: {
    name: string;
    phone: string;
  };
};
export const contactUs = {
  useContactUs: ({ inputValue }: Contact) =>
    apiService.post('profile/contact-us/', inputValue),
};
