# Merchant Guide

A brief tutorial for business owners who want to link their stores to our
payment system.

## Login

Login with your username and password at https://arzsepaar.ae/login/.

![login-page](resources/login-page.png)

## Switch Shop

You can choose the "switch account" button from the sidebar that is located
directly beneath the shop name. The list of all of your shops will then appear.
Choose the store you want to work with.

![switch-shop](resources/switch-shop.png)

## Get the Shop ID

Go to the second tab, "Store settings," on the opening page after selecting the
"Settings" button from the sidebar.

![shop-id](resources/shop-id.png)

## Set up callback URL

You can also set your callback URL on the "Store settings" page.
You won't get any notifications if you leave this form blank.

![callback](resources/callback.png)

## Get the API key

You need an API key in order to access your account from the code.
You must always keep this key in a safe place and never give it to anyone else.
Since everyone would have complete power over your account with this API key.

You may find your API key under the "Account settings" tab by selecting the
"Account" button from the sidebar.

![api-key](resources/api-key.png)

## Generate an invoice

To create an invoice, you can use your shop ID and API key.
You can change your credentials in the example below:

```shell
curl --request POST \
  --url https://arzsepaar.ae/self/shops/<YOUR-SHOP-ID-HERE>/generate-invoice/ \
  --header 'Authorization: Token <YOUR-API-KEY-HERE>' \
  --header 'Content-Type: application/json' \
  --data '{
    "amount": <AMOUNT-IN-USDT>
  }'
```

The final request can look something like this:

```shell
curl --request POST \
  --url https://arzsepaar.ae/self/shops/9f043cb2-a006-4c44-9ba8-1f4468c178c2/generate-invoice/ \
  --header 'Authorization: Token 263f33390ddc255edc1f64a3f88a972b9cc1a684' \
  --header 'Content-Type: application/json' \
  --data '{
      "amount": 100
  }'
```

If everything went smoothly, and you submitted the right request, the server
will reply to you as follows:

```json
{
  "id": "92b55d28-c543-45e3-b79b-c8cef6e2a05d",
  "status": "New",
  "amount": "100.000000",
  "description": null,
  "currency": "USDTERC20",
  "reference": "fc23cd4bce"
}
```

You are going to utilize this ID to redirect your consumer to our website.

## Generate payment page URL

To redirect your customer to the payment page, create a simple URL like this:

```shell
https://arzsepaar.ae/payment/?id=<YOUR-INVOICE-ID>
```

Users will be redirected to a payment page with your shop's name and invoice
amount.

![payment-page](resources/payment-page.png)

They can choose from a list of available coins on this page, and after the
transaction is verified, you can receive the money.

## Webhook

After payment verification, our server will send a POST request to your shop's
callback URL. The payload, or body of the request, is as follows:

```json
{
  "shop_name": "eBay",
  "order_id": "",
  "order_description": null,
  "invoice_id": "92b55d28-c543-45e3-b79b-c8cef6e2a05d",
  "invoice_currency": "USDTERC20",
  "invoice_amount": 100,
  "invoice_reference": "fc23cd4bce",
  "invoice_status": "NEW",
  "payment_address": null,
  "payment_currency": null,
  "payment_amount": null,
  "payment_received_amount": null,
  "payment_outcome_amount": null,
  "payment_rate": null,
  "created_at": "2023-03-17 19:26:21.676974+00:00",
  "modified_at": "2023-03-17 19:26:21.676997+00:00",
  "deposited_at": null
}
```
