import {createContext, useReducer} from "react"

const initialState = {list: [], loading: false, error: false}

const reducer = (state, action) =>
{
    switch (action.type)
    {
        case "setCurrencies":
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

const initializer = (arg) => console.log("CURRENCIES INITIALIZED.", arg)

export const CurrenciesContext = createContext(null)

export const CurrenciesProvider = props =>
{
    const [data, dispatch] = useReducer(reducer, initialState, initializer)
    return (
        <CurrenciesContext.Provider value={[data, dispatch]}>
            {props.children}
        </CurrenciesContext.Provider>
    )
}
