import axios from "axios"
import {USER} from "../configs/urls"
import {useContext} from "react"
import {UserContext} from "../contexts/user"

export const useGetUser = () =>
{
    const [, dispatch] = useContext(UserContext)
    return async () =>
    {
        try
        {
            await dispatch({type: "request"})
            const res = await axios.get(USER(), {withCredentials: true})
            await dispatch({type: "setUser", payload: {user: res.data}})
        } catch (e)
        {
            if (!e.response)
                dispatch({type: "error", payload: {error: e.message}})
            else
                console.log(e.response.status, (dispatch({type: "error", payload: {error: e.response.data.error}})))
        }
    }
}
