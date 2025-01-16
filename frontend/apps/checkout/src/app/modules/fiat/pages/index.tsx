import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InvoiceContainer, InvoiceMain } from '@checkout/core/style';
import { InvoiceHeader } from '@checkout/app/styled';
import { fiatPaymentApi } from '@checkout/app/modules/fiat/core/service';
import { useMutation } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { fiatPaymentsType, offersProviderType } from '@checkout/app/modules/fiat/core/model';
import { Footer, MainContainer } from '@new-zion/theme-ui';
import { footerText } from '@checkout/core/constant';
import SkeletonCard from '@merchant/app/modules/account/pages/shops/components/SkeletonCard';

const Fiat = () => {
  const { id } = useParams();
  const [offers, setOffers] = useState<offersProviderType[]>([]);
  const [fiatPayment, setFiatPayment] = useState<fiatPaymentsType>();
  const { mutate: getFiatPayment, isLoading } = useMutation(
    fiatPaymentApi.getFiatPaymentStatus
  );
  const { mutate: createFiatPayment } = useMutation(
    fiatPaymentApi.createFiatPayment
  );

  const selectOfferOfFiat = (provider: string, paymentMethod: string) => {
    createFiatPayment(
      {
        id: id as string,
        payload: {
          provider,
          payment_method: paymentMethod
        }
      },
      {
        onSuccess: ({ data }) => {
          setFiatPayment(data);
        }
      }
    )
  }
  useEffect(() => {
    getFiatPayment(
      { id: id as string },
      {
        onSuccess: ({ data }) => {
          setOffers(data.offers);
          setFiatPayment(data);
        },
      }
    );
  }, []);
  return (
    <InvoiceContainer>
      <InvoiceHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          Zion
        </Typography>
      </InvoiceHeader>
      {!isLoading && (
        <>
          {!fiatPayment?.external_redirect_url ? (
            <Container sx={{ maxWidth: 'unset !important' }}>
              <InvoiceMain>
                <MainContainer>
                  {offers.map((offer) => (
                    <Box padding={2}>
                      Provider name: {offer.provider_code}
                      <Box display="flex" gap={3} paddingTop={2}>
                        {offer.offers.map((offerItem) => (
                          <Box
                            border={1}
                            padding={2}
                            borderRadius={3}
                            sx={{ cursor: 'pointer' }}
                            onClick={() =>
                              selectOfferOfFiat(
                                offer.provider_code,
                                offerItem.method
                              )
                            }
                          >
                            {offerItem.method_name}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  ))}
                </MainContainer>
              </InvoiceMain>
            </Container>
          ) : (
            <Box display="flex" justifyContent="center">
              <iframe src={fiatPayment?.external_redirect_url} height={500} width={800} />
            </Box>
          )}
        </>
      )}
      <Footer footerText={footerText} />
    </InvoiceContainer>
  );
};

export default Fiat;
