import React, {createContext, FC, ReactNode, useState} from 'react';


type CurrentShop = {
  id: string,
  created_at: string,
  modified_at: string,
  name: string,
  active: boolean,
  default: boolean,
  webhook_url: string,
  underpaid_threshold: string,
  overpaid_threshold: string,
  auto_convert_currency: string,
  auto_convert_currency_name: string,
  auto_convert: boolean
}

type ShopContextType = {
  context: CurrentShop,
  setContext: React.Dispatch<React.SetStateAction<CurrentShop>>
}

const initialValue:CurrentShop = {
  id: '',
  created_at: '',
  modified_at: '',
  name: '',
  active: false,
  default: false,
  webhook_url: '',
  underpaid_threshold: '',
  overpaid_threshold: '',
  auto_convert_currency: '',
  auto_convert_currency_name: '',
  auto_convert: false
}

const shopContextState:ShopContextType = {
  context: initialValue,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  setContext: () => {}
}


const ShopContext = createContext<ShopContextType>(shopContextState)


export interface ICurrentShopProvider {
  children: ReactNode
}

const CurrentShopProvider:FC<ICurrentShopProvider> = ({children}) => {
  const [context, setContext] = useState<CurrentShop>(initialValue)
  return (
    <ShopContext.Provider value={{ context, setContext }}>
      {children}
    </ShopContext.Provider>
  )
}

export default CurrentShopProvider;
