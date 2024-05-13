import {useQuery} from '@tanstack/react-query'
import apiService from '@support/core/services';
import { useState } from 'react';
export const useIp = () => {
  const GET_IPS = 'shop-ips/';
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    status: '',
    shop: shop,
  });
  const [offset, setOffset] = useState<number>(0);
  const limit = 10;
  // const count = useRef<number>(0);
  const { isLoading, data } = useQuery(
    ['getIP', offset, inputValues],
    async () => {
    const res = await apiService.get(`${GET_IPS}?offset=${offset}&limit=${limit}&ordering=-created_at`, {
      params: inputValues
    });
    return res.data;
  }, {
    retry: false,
  });

  const goTo = (page: number) => {
    const _offset = page * limit
    setOffset(_offset);
  }

  return {
    data,
    isLoading,
    goTo,
    setInputValues,
    inputValues
  }
}
