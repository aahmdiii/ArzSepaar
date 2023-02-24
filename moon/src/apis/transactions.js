import {useContext} from "react"
import axios from "axios"
import {TRANSACTIONS} from "../configs/urls"
import {TransactionContext} from "../contexts/transaction"

export const useGetTransactions = () =>
{
    const [, dispatch] = useContext(TransactionContext)
    return async () =>
    {
        try
        {
            await dispatch({type: "request"})
            const res = await axios.get(TRANSACTIONS(), {withCredentials: true})
            await dispatch({type: "setTransactions", payload: {list: res.data}})
        } catch (e)
        {
            if (!e.response)
                dispatch({type: "error", payload: {error: e.message}})
            else
                console.log(e.response.status, (dispatch({type: "error", payload: {error: e.response.data.error}})))
        }
    }
}
