from rest_framework.exceptions import APIException


class ServiceUnavailable(APIException):
    status_code = 503
    default_detail = 'service temporarily unavailable, try again later.'
    default_code = 'service_unavailable'


class InvalidNetwork(APIException):
    status_code = 503
    default_detail = 'inserted network is not valid'
    default_code = 'invalid_network'
