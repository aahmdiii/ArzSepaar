import {useContext} from "react"
import axios from "axios"
import {CURRENCIES} from "../configs/urls"
import {CurrenciesContext} from "../contexts/currencies"

export const useGetTransactions = () =>
{
    const [, dispatch] = useContext(CurrenciesContext)
    return async () =>
    {
        try
        {
            await dispatch({type: "request"})
            const res = await axios.get(CURRENCIES(), {withCredentials: true})
            await dispatch({type: "setCurrencies", payload: {list: res.data}})
        } catch (e)
        {
            if (!e.response)
                dispatch({type: "error", payload: {error: e.message}})
            else
                console.log(e.response.status, (dispatch({type: "error", payload: {error: e.response.data.error}})))
        }
    }
}
