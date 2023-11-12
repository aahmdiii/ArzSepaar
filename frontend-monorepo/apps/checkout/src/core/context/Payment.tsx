import React, { createContext, ReactNode, useState } from 'react';
import { PaymentInfoType } from '@checkout/app/modules/invoice/core/model';

const initialPaymentInfo: PaymentInfoType = {
  address: '',
  currency: '',
  shop_name: '',
  order_id: '',
  order_description: '',
  coin_code: '',
  network_name: '',
  amount: 0,
  due_date: '2023-11-11T20:34:34.582111Z',
};

type PaymentContextType = {
  context: PaymentInfoType;
  setContext: React.Dispatch<React.SetStateAction<PaymentInfoType>>;
};

const initPaymentContext = {
  context: initialPaymentInfo,
  setContext: () => {},
};

// create context
const PaymentContext = createContext<PaymentContextType>(initPaymentContext);

// create property context
const PaymentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [context, setContext] =
    useState<PaymentInfoType>(initialPaymentInfo);

  return (
    <PaymentContext.Provider value={{ context, setContext }}>
      {children}
    </PaymentContext.Provider>
  );
};

export { PaymentProvider, PaymentContext };
