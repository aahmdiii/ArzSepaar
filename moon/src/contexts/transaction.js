import {createContext, useReducer} from "react"

const initialState = {list: [], loading: false, error: false}

const reducer = (state, action) =>
{
    switch (action.type)
    {
        case "setTransactions":
            return {list: action.payload.list, loading: false, error: false}
        case "request":
            return {...state, loading: true, error: false}
        case "reset":
            return initialState
        case "error":
            return {...state, loading: false, error: action.payload.error}
        default:
            throw new Error()
    }
}

const initializer = (arg) => console.log("TRANSACTIONS INITIALIZED.", arg)

export const TransactionContext = createContext(null)

export const TransactionProvider = props =>
{
    const [data, dispatch] = useReducer(reducer, initialState, initializer)
    return (
        <TransactionContext.Provider value={[data, dispatch]}>
            {props.children}
        </TransactionContext.Provider>
    )
}
