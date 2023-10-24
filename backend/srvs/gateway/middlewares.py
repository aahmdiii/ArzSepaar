import json
import re


class ShopIdAnnotatorMiddleware:

    def __init__(self, get_response) -> None:
        self.get_response = get_response

    def __call__(self, request):
        shop_id = None

        pattern = r".*/shops/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})/.*$"
        match = re.search(pattern, request.path)

        if match is not None:
            shop_id = match.group(1)

        elif request.method in ("GET", "DELETE"):
            keys_with_shop = []
            for key, value in request.GET.items():
                if "shop" in key:
                    keys_with_shop.append(value)
            if len(keys_with_shop) == 1:
                shop_id = keys_with_shop[0]

        elif request.method in ("POST", "UPDATE", "PATCH"):
            body = json.loads(request.body.decode())
            keys_with_shop = []
            for key, value in body.items():
                if "shop" in key:
                    keys_with_shop.append(value)
            if len(keys_with_shop) == 1:
                shop_id = keys_with_shop[0]

        request.shop_id = shop_id
        response = self.get_response(request)
        return response
