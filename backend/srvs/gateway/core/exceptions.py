from rest_framework import (
    status,
)
from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    NotAuthenticated,
)

from backend.srvs.gateway.core.settings import (
    MAX_ESTIMATED_AMOUNT,
)


class CustomAuthenticationFailed(AuthenticationFailed):
    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = "Incorrect authentication credentials."
    default_code = "authentication_failed"


class EmailExistsException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "email already exists"
    default_code = "email_exists"


class OTPNotEnabledException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "otp service is not enabled"
    default_code = "otp_not_enabled"


class ServiceUnavailable(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "service temporarily unavailable, try again later."
    default_code = "service_unavailable"


class InvalidCurrency(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "this currency is not valid"
    default_code = "invalid_currency"


class DelegateExists(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "delegation is already done for this payment"
    default_code = "delegate_exists"


class MultipleDeposit(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "this payment already have deposit"
    default_code = "multiple_deposit"


class DepositExistsError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "this payment already have deposit"
    default_code = "deposit_exists"


class InsufficientNativeCurrency(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "not enough native currency"
    default_code = "insufficient_native_currency"


class InvalidInvoice(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid invoice"
    default_code = "invalid_invoice"


class GeneratePreliminaryForDeactivatedShop(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "deactivated shop can not generate invoice tools"
    default_code = "new_invoice_tool_deactivated_shop"


class Duplicate(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "duplicate record"
    default_code = "duplicate_order"


class EmptyPayment(APIException):
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_detail = "Payment dose not exist"
    default_code = "empty_payment"


class DustTransaction(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "transaction is dust"
    default_code = "dust"


class DuplicateTransaction(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "transaction already exists"
    default_code = "duplicate_transaction"


class DuplicateInternalTransaction(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "internal transaction already exists"
    default_code = "duplicate_internal_transaction"


class InvalidTransactionHash(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid transaction hash"
    default_code = "invalid_tx_hash"


class DisabledCoin(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "disabled coin"
    default_code = "disabled_coin"


class DeactivateDefaultShopException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "default shop can't deactivate"
    default_code = "deactivate_shop"


class InsufficientBalance(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "insufficient balance"
    default_code = "insufficient_balance"


class WithdrawalNotFound(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "there is no withdrawal"
    default_code = "withdrawal_not_found"


class WithdrawalInvalidType(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Invalid type of withdrawal"
    default_code = "withdrawal_invalid_type"


class ConversionInvalidType(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Invalid type of conversion"
    default_code = "conversion_invalid_type"


class TransferToBinanceNotFound(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "transfer to binance not found"
    default_code = "transfer_to_binance_not_found"


class PaymentNotConverted(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "payment mot converted"
    default_code = "payment_mot_converted"


class AlreadyApproved(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "request already approved"
    default_code = "already_approved"


class AlreadyDisapproved(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "request already disapproved"
    default_code = "already_disapproved"


class NotFailedWithdrawalError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Only failed withdrawals could be refunded"
    default_code = "only_failed_withdrawal_could_refunded"


class RefundedWithdrawalError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "This withdrawal has been refunded"
    default_code = "withdrawal_been_refunded"


class Disapproved(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "request is disapproved, create another"
    default_code = "disapproved"


class UnderMinimumAcceptedAmount(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "under minimum accepted amount"
    default_code = "under_minimum"


class InvalidDecimals(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid decimals"
    default_code = "invalid_decimals"


class TooManyShops(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "too many shops created"
    default_code = "too_many_shops"


class TooManyReferralLinksException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "too many referral links created"
    default_code = "too_many_referral_links"


class InvalidIPException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid ip to perform this operation"
    default_code = "invalid_ip"


class InvalidWalletException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid wallet to perform this operation"
    default_code = "invalid_wallet"


class UnavailableNetwork(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "not available network at this moment"
    default_code = "not_available_network"


class UserDoesNotExist(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "user does not found with this email address"
    default_code = "not_found_user"


class SelfUserNotAllowed(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "your own user cannot be added"
    default_code = "self_not_allowed"


class CurrencyDoesNotExist(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "currency does not found with this name"
    default_code = "not_found_currency"


class DonationLinkDoesNotExist(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "donation does not found with this slug"
    default_code = "not_found_donation"


class DonationInactive(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "donation with this slug is currently inactive"
    default_code = "inactive_donation"


class PosLinkDoesNotExist(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "pos link does not found with this slug"
    default_code = "not_found_pos_link"


class SubscriptionCustomerDoesNotExist(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "subscription customer does not found with this id"
    default_code = "not_found_subscription_customer"


class DuplicateSubscriptionCustomerException(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "Customer already exist on this plan"
    default_code = "subscription_customer_duplication"


class SubscriptionInactiveError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Subscription is not active"
    default_code = "subscription_not_active"


class AmountTooHigh(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = f"Amount should be less than {MAX_ESTIMATED_AMOUNT} dollars."
    default_code = "amount_too_high"


class DonationFieldRequired(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "donation field required"
    default_code = "required_field"


class InvalidKYC(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "kyc has not been done"
    default_code = "invalid_kyc"


class InvalidPaymentStatus(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "this payment can not be resolved"
    default_code = "invalid_payment_status"


class InvalidAddress(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "invalid address"
    default_code = "invalid_address"


class FixedRateRequiredError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = (
        "Fees or commissions can only be applied to invoices with a fixed rate"
    )
    default_code = "not_allowed_without_fixed_rate"


class TroubleshootTimeLimitError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "A deposit was recently made. Please wait."
    default_code = "troubleshoot_time_limit"


class NoDepositError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "No deposit has been made."
    default_code = "no_deposit"


class ReferralLinkNotFound(APIException):
    status_code = status.HTTP_404_NOT_FOUND
    default_detail = "Referral link does not exist."
    default_code = "referral_link_not_found"


class InvalidChangeCurrencyError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "this change is not possible"
    default_code = "change_not_possible"


class UnableToSendMessage(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Unable to send message to this phone number."
    default_code = "unable_to_send_message"


class InvalidShopWalletForWithdrawalError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "entered address is not valid"
    default_code = "invalid_address_for_withdrawal"


class InvalidPaymentCurrencyError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Payment currency could not be fiat."
    default_code = "invalid_payment_currency"


class InvalidFiatPaymentCurrencyError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Fiat payment currency must be fiat."
    default_code = "invalid_fiat_payment_currency"


class InvalidFiatPaymentDestinationCurrencyError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Fiat payment destination currency could not be fiat."
    default_code = "invalid_fiat_payment_destination_currency"


class FiatPaymentDestinationCurrencyRequiredError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Destination currency for fiat payment is required."
    default_code = "destination_currency_fiat_payment_is_required"


class FiatMustNotHaveNetworkError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Fiat currency must not have network."
    default_code = "fiat_must_not_have_network"


class NonFiatMustHaveNetworkError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Currencies except fiat must have network."
    default_code = "non_fiat_must_have_network"


class InvalidCountryError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Country is not valid."
    default_code = "invalid_country"


class StateIsRequiredError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "State is required for US."
    default_code = "state_required"


class StateMustOnlySetForUSError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "State only must be set for US."
    default_code = "state_must_only_set_for_us"


class InvalidStateError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "State is not valid."
    default_code = "invalid_state"


class NoOfferAvailableFiatPaymentError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "No offer available for this currency at this moment."
    default_code = "no_offer_available"


class NoOfferAvailableFiatInCountryPaymentError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = (
        "No offer available for this currency in selected country at this moment."
    )
    default_code = "no_offer_available_in_country"


class InvalidMethodOrProviderFiatPaymentError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Provider or method is not available."
    default_code = "provider_or_method_not_available"


class AlreadyOrderCreatedFiatPaymentError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Order already is created for this payment."
    default_code = "order_already_created"


class ExternalOrderNotCreatedFiatPaymentError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Order is not created."
    default_code = "order_not_created"


class DustManualCollectTransactionError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Entered extra fee makes this transaction dust."
    default_code = "dust_manual_collect_transaction"


class NoManualCollectTransactionFoundError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Manual transaction does not found error."
    default_code = "no_manual_transaction_found_error"


class NoHTXWithdrawalTransactionFoundError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Withdrawal transaction does not found."
    default_code = "no_withdrawal_transaction_found_error"


class ConversionIsDisabledError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Conversion is disabled."
    default_code = "conversion_disabled"


class ConversionWithdrawalAlreadyExistsError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Withdrawal of conversion already exists."
    default_code = "conversion_withdrawal_already_exists"


class CurrencyIsNotConvertableError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Selected currency is not convertable"
    default_code = "not_convertable_currency"


class ChangellyNotAvailableError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Fiat service is not available"
    default_code = "fiat_service_not_available"


class ChangellyAmountLimitError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "The entered amount is outside the allowed range"
    default_code = "changelly_amount_limit_error"


def handler(exc, context):
    from rest_framework.views import (
        exception_handler,
    )

    if isinstance(exc, AuthenticationFailed | NotAuthenticated):
        exc = CustomAuthenticationFailed()

    return exception_handler(exc, context)
