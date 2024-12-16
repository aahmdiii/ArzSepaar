import React, { Suspense, useEffect, useState } from 'react';
import { Route, Routes, Navigate, useParams } from 'react-router-dom';
import Invoice from './pages';
import LoadingPage from '@checkout/core/components/LoadingPage';
import { invoiceApi } from '@checkout/app/modules/invoice/core/service';
import { useMutation } from '@tanstack/react-query';

const InvoiceRoutes = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [redirectPath, setRedirectPath] = useState<string | null>(null);
  const [isInvoice, setIsInvoice] = useState(false);

  const { mutate: fetchInvoice } = useMutation(invoiceApi.getInvoicesById, {
    onSuccess: ({ data }) => {
      const { payment_created_at, payment_id, shop_active } = data;

      if (shop_active) {
        if (payment_created_at) {
          setRedirectPath(`/payment/${payment_id}`);
        } else {
          setIsInvoice(true);
        }
      } else {
        setRedirectPath('/error/503');
      }
      setLoading(false);
    },
    onError: () => {
      setRedirectPath('/error/404');
      setLoading(false);
    },
  });

  useEffect(() => {
    if (id) {
      fetchInvoice({ id });
    }
  }, [id]);

  if (loading) {
    return <LoadingPage open={loading} />;
  }

  if (redirectPath) {
    return <Navigate to={redirectPath} replace />;
  }

  if (isInvoice) {
    return <Invoice />;
  }

  return null;
};

const ConditionalInvoiceRoutes = () => {
  return (
    <Suspense fallback={<LoadingPage open />}>
      <Routes>
        <Route path="/:id" element={<InvoiceRoutes />} />
      </Routes>
    </Suspense>
  );
};

export default ConditionalInvoiceRoutes;
