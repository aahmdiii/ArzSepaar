import React from "react"
import {UserProvider} from "../user"
import {CurrenciesProvider} from "../currencies"
import {TransactionProvider} from "../transaction"

export default function ContextProvider({children})
{
    return (
        <UserProvider>
            <CurrenciesProvider>
                <TransactionProvider>
                    {children}
                </TransactionProvider>
            </CurrenciesProvider>
        </UserProvider>
    )
}
