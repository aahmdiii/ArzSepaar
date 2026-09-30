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
import { Footer, MainContainer } from '@new-arzsepaar/theme-ui';
import logo from '@new-arzsepaar/assets/png/logo.png';
import { footerText } from '@checkout/core/constant';

const Fiat = () => {
  const { id } = useParams();
  const [offers, setOffers] = useState<offersProviderType[]>([]);
  const [fiatPayment, setFiatPayment] = useState<fiatPaymentsType>();
  const { mutate: getFiatPayment, isLoading } = useMutation(
    fiatPaymentApi.getFiatPaymentStatus
  );
  const { mutate: getProviders, data: providerList } = useMutation(
    fiatPaymentApi.getProviders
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
    getProviders();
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
        <img src={logo} alt="ArzSepaar" style={{ height: 36, width: 'auto' }} />
      </InvoiceHeader>
      {!isLoading && (
        <>
          {!fiatPayment?.external_redirect_url ? (
            <Container sx={{ maxWidth: 'unset !important' }}>
              <InvoiceMain>
                <MainContainer>
                  {offers.map((offer) => (
                    <Box padding={2}>
                      <Box display="flex">
                        {providerList?.data.results.map((provider: any) => {
                          const isMatchingProvider =
                            provider.code === offer.provider_code.toLowerCase();
                          return isMatchingProvider ? (
                            <div>
                              <img
                                src={provider.icon_url}
                                alt={provider.name}
                                width={150}
                                height="fit-content"
                              />
                              <Typography>
                                Provider name : &nbsp;
                                {provider.name}
                              </Typography>
                            </div>
                          ) : null;
                        })}
                      </Box>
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
            <Box display="flex" justifyContent="center" height="75vh">
              <iframe
                src={fiatPayment?.external_redirect_url}
                width="100%"
                height="100%"
                style={{ border: 'none' }}
              />
            </Box>
          )}
        </>
      )}
      <Footer footerText={footerText} />
    </InvoiceContainer>
  );
};

export default Fiat;
