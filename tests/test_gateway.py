import os
import sys
from settings import (
    PASSWORD,
    GATEWAY_URL,
    USER_NAME,
    COIN,
    ADDRESS,
    BSC_URL,
    BSC_DECIMALS,
    TRX_DECIMALS,
    TRX_URL,
    PRIVATE_KEY,
)

project_root = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
print(project_root)
sys.path.insert(0, project_root)

import json
from datetime import datetime as dtt
from time import sleep

import requests
from environs import Env
from selenium import webdriver
from selenium.common.exceptions import ElementClickInterceptedException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

from backend.libs.networks.http import HTTPError
from backend.adapters.blockchain import BlockchainAdapter

env = Env()
env.read_env()

WEBHOOK_URL = "https://www.putsreq.com/"
coins = [
    "trx",
    "eth",
    "bnb",
    "xrp",
    "ltc",
    "usdc",
    "busd",
    "doge",
    "xmr",
    "dash",
    "zec",
]
SLEEP_DURATION = 5
ORDER_AMOUNT = 1


def find_element_by_text(driver, css_selector, text):
    elems = driver.find_elements(by=By.CSS_SELECTOR, value=css_selector)
    for elem in elems:
        if elem.text == text:
            return elem

    raise Exception("Element not found!")


def find_elements_by_text_inclusion(driver, css_selector, text):
    elems = driver.find_elements(by=By.CSS_SELECTOR, value=css_selector)
    results = []
    for elem in elems:
        if text in elem.text:
            results.append(elem)

    if not len(results):
        raise Exception("Element not found!")
    return results


def find_element_by_placeholder(driver, css_selector, placeholder_text):
    elems = driver.find_elements(by=By.CSS_SELECTOR, value=css_selector)
    for elem in elems:
        if elem.get_attribute("placeholder") == placeholder_text:
            return elem

    raise Exception("Element not found!")


def login(driver):
    driver.get(f"{GATEWAY_URL}/")
    login_button = driver.find_element(by=By.CSS_SELECTOR, value=".btn.btn_login")
    login_button.click()

    username_input = driver.find_element(by=By.CSS_SELECTOR, value="#id_username")
    username_input.send_keys(USER_NAME)

    username_input = driver.find_element(by=By.CSS_SELECTOR, value="#id_password")
    username_input.send_keys(PASSWORD)

    sleep(SLEEP_DURATION)

    element = driver.find_elements(by=By.CSS_SELECTOR, value="iframe")[0]
    driver.switch_to.frame(element)

    driver.find_element(by=By.XPATH, value='//*[@id="recaptcha-anchor"]/div[1]').click()

    sleep(SLEEP_DURATION)

    driver.switch_to.default_content()

    submit_login_button = driver.find_element(by=By.CSS_SELECTOR, value=".login-button")
    submit_login_button.click()

    sleep(SLEEP_DURATION)
    sleep(SLEEP_DURATION)

    driver.refresh()

    sleep(SLEEP_DURATION)


def get_api_key(driver):
    driver.get(f"{GATEWAY_URL}/panel/")
    elem = driver.find_element(by=By.XPATH, value='//p[normalize-space()="Account"]')
    elem.click()

    sleep(SLEEP_DURATION)

    # create new api key
    elems = find_elements_by_text_inclusion(driver, "div.container-box", "API Key")
    parent = elems[0]
    confirm_button = parent.find_element(by=By.CSS_SELECTOR, value=".button")
    confirm_button.click()
    confirm_button = find_element_by_text(driver, "div.button.button-fill-blue", "Yes")
    confirm_button.click()

    sleep(SLEEP_DURATION)

    # get data
    elems = find_elements_by_text_inclusion(driver, "div.container-box", "API Key")
    parent = elems[0]
    content = parent.text.split("\n")
    api_key = content[2]
    return api_key


def get_shop_id(driver):
    driver.get(f"{GATEWAY_URL}/panel/")
    elem = driver.find_element(by=By.XPATH, value='//p[normalize-space()="Settings"]')
    while True:
        try:
            elem.click()
            break
        except ElementClickInterceptedException:
            pass

    elem = find_element_by_text(driver, "div.panel-content-table-tab", "Shop settings")
    elem.click()

    elems = find_elements_by_text_inclusion(driver, "div.container-box", "Shop ID")
    elem = elems[0]
    content = elem.text.split("\n")
    shop_id = content[2]
    return shop_id


def generate_request_catcher():
    driver = webdriver.Chrome()
    driver.maximize_window()
    driver.get(WEBHOOK_URL)
    subdomain_btn = driver.find_element(
        by=By.XPATH, value='//button[normalize-space()="Create a PutsReq"]'
    )
    subdomain_btn.click()
    url = driver.current_url
    print(url)
    url = url.replace("/inspect", "")
    return driver, url


def get_webhook_sent_request(request_catcher_driver):
    update_btn = request_catcher_driver.find_element(
        by=By.CSS_SELECTOR, value=".btn.btn-primary.tm10"
    )
    update_btn.click()

    request_result = request_catcher_driver.find_element(
        by=By.CSS_SELECTOR, value="#collapseTwo"
    )
    content = request_result.text
    result = json.loads(content)
    return result


def set_hooker_url(driver, url):
    driver.get(f"{GATEWAY_URL}/panel/")
    elem = driver.find_element(by=By.XPATH, value='//p[normalize-space()="Settings"]')
    elem.click()

    elem = find_element_by_text(driver, "div.panel-content-table-tab", "Shop settings")
    elem.click()

    edit_button = driver.find_element(
        by=By.CSS_SELECTOR, value=".title-style-blue-3.cursor-pointer"
    )
    edit_button.click()

    url_input = find_element_by_placeholder(
        driver, ".title-style-input", "http://www.example.com"
    )
    url_input.send_keys(Keys.CONTROL, "a")
    url_input.send_keys(Keys.BACKSPACE)
    url_input.send_keys(url)
    password_input = find_element_by_placeholder(
        driver, ".title-style-input", "Your current password"
    )
    password_input.send_keys(PASSWORD)

    submit_button = driver.find_element(
        by=By.CSS_SELECTOR, value=".button.button-fill-blue"
    )
    submit_button.click()


def create_order(shop_id, api_key):
    payload = {"amount": ORDER_AMOUNT}
    headers = {"Authorization": f"TOKEN {api_key}"}
    response = requests.post(
        url=f"{GATEWAY_URL}/self/shops/{shop_id}/generate-invoice/",
        data=payload,
        headers=headers,
    )

    if not response.ok:
        print(response, response.text)
        raise Exception("Problem with creating order!")

    result = response.json()
    return result


def get_order_status(driver, reference):
    driver.get(f"{GATEWAY_URL}/panel/")
    driver.refresh()
    elem = driver.find_element(by=By.XPATH, value='//p[normalize-space()="Wallet"]')
    elem.click()

    try_count = 10
    order_text = ""
    while try_count > 0:
        try:
            sleep(SLEEP_DURATION)
            reference_input = driver.find_element(
                by=By.CSS_SELECTOR,
                value=".panel-content-table-filter-form-search-field",
            )
            reference_input.send_keys(Keys.CONTROL, "a")
            reference_input.send_keys(Keys.BACKSPACE)
            reference_input.send_keys(reference)

            elems = find_elements_by_text_inclusion(
                driver, ".panel-content-table-payments-content-row", reference
            )
            order_row = elems[0]
            order_text = order_row.text
            break
        except Exception as e:
            print(e)
            try_count -= 1
            sleep(SLEEP_DURATION * 2)
            print("Problem with getting order status")

    if try_count == 0:
        raise Exception("Order is not added to payments list")

    if "New" in order_text:
        return "New"
    elif "Completed" in order_text:
        return "Completed"
    elif "Expired" in order_text:
        return "Expired"
    elif "Pending" in order_text:
        return "Pending"

    raise Exception(f"Unknown status for order [{reference}]")


def create_payment(driver, order_id, coin="trx"):
    driver.get(f"{GATEWAY_URL}/payment/?id={order_id}")
    driver.implicitly_wait(SLEEP_DURATION * 4)
    # WebDriverWait(driver, 100).until(lambda driver: driver.execute_script('return document.readyState') == 'complete')
    coin_search = driver.find_element(
        by=By.CSS_SELECTOR, value=".input-field-wrapper .sub-title-2"
    )
    coin_search.send_keys(Keys.CONTROL, "a")
    coin_search.send_keys(Keys.BACKSPACE)
    coin_search.send_keys(coin)

    coin_button = driver.find_element(by=By.CSS_SELECTOR, value=".payment-coin-wrapper")
    coin_button.click()

    sleep(SLEEP_DURATION)
    payment_address_elem = driver.find_element(
        by=By.CSS_SELECTOR, value=".flex-row.flex-wrap .address"
    )
    payment_address = payment_address_elem.text

    payment_value_elem = driver.find_element(
        by=By.CSS_SELECTOR, value=".sub-title-1 span"
    )
    payment_value_text = payment_value_elem.text
    payment_value = payment_value_text.split(" ")[0]

    payment_expiration = driver.find_element(by=By.CSS_SELECTOR, value=".timer")
    expiration_text = payment_expiration.text.replace("\n", "")
    expiration_time = dtt.strptime(expiration_text, "%H:%M:%S") - dtt.strptime(
        "00:00", "%H:%M"
    )

    return payment_address, payment_value, expiration_time


def pay_order(address, value):
    decimals: int
    if COIN.lower() == "trx" and TRX_URL and TRX_DECIMALS:
        blockchain = BlockchainAdapter(api_url=TRX_URL)
        decimals = TRX_DECIMALS
    elif COIN.lower() == "bnb" and BSC_URL and BSC_DECIMALS:
        blockchain = BlockchainAdapter(api_url=BSC_URL)
        decimals = BSC_DECIMALS
    else:
        raise Exception(
            f"COIN and/or [{COIN.upper()}]_URL, [{COIN.upper()}]_DECIMALS variables are not set in environment or invalid value for coin"
        )

    if not ADDRESS or not PRIVATE_KEY:
        raise Exception("ADDRESS and/or PRIVATE_KEY not set")
    payload = {
        "sender": ADDRESS,
        "receiver": address,
        "currency": COIN.upper(),
        "amount": int((float(value) + float(value) * 0.2) * 10**decimals),
        # "amount": value,
    }
    print("payload ", payload)
    sent_result = blockchain.send_transaction(PRIVATE_KEY, payload)
    return sent_result


def create_order_print_details(shop_id, api_key):
    order = create_order(shop_id=shop_id, api_key=api_key)
    print(f"Order id: {order['id']}")
    print(f"Order reference: {order['reference']}")
    return order


def test_check_order_becomes_new():
    driver = webdriver.Chrome()
    driver.maximize_window()
    login(driver)
    api_key = get_api_key(driver)
    shop_id = get_shop_id(driver)

    rq_driver, webhook_url = generate_request_catcher()
    set_hooker_url(driver, webhook_url)

    order = create_order_print_details(shop_id=shop_id, api_key=api_key)

    status = get_order_status(driver, order["reference"])
    driver.close()
    assert status == "New"

    respond = get_webhook_sent_request(rq_driver)

    try_count = 12
    while try_count > 0:
        respond = get_webhook_sent_request(rq_driver)
        if respond["status"] == "New":
            break
        sleep(SLEEP_DURATION)

    rq_driver.close()
    if try_count == 0:
        raise Exception("Could not get webhook")

    assert respond["reference"] == order["reference"]
    assert respond["status"] == "New"


def test_check_order_becomes_pending():
    driver = webdriver.Chrome()
    driver.maximize_window()
    login(driver)
    api_key = get_api_key(driver)
    shop_id = get_shop_id(driver)

    rq_driver, webhook_url = generate_request_catcher()
    set_hooker_url(driver, webhook_url)

    order = create_order_print_details(shop_id=shop_id, api_key=api_key)

    address, value, expire = create_payment(driver, order["id"], COIN)
    status = get_order_status(driver, order["reference"])
    driver.close()
    assert status == "Pending"

    try_count = 12
    while try_count > 0:
        respond = get_webhook_sent_request(rq_driver)
        if respond["status"] == "Pending":
            break
        sleep(SLEEP_DURATION)

    rq_driver.close()
    if try_count == 0:
        raise Exception("Could not get webhook")

    assert respond["reference"] == order["reference"]
    assert respond["status"] == "Pending"


def test_check_order_becomes_expired():
    driver = webdriver.Chrome()
    driver.maximize_window()
    login(driver)
    api_key = get_api_key(driver)
    shop_id = get_shop_id(driver)

    rq_driver, webhook_url = generate_request_catcher()
    set_hooker_url(driver, webhook_url)

    order = create_order_print_details(shop_id=shop_id, api_key=api_key)

    address, value, expire = create_payment(driver, order["id"], COIN)
    sleep(expire.seconds + int(expire.seconds * 0.2))

    status = get_order_status(driver, order["reference"])
    driver.close()
    assert status == "Expired"

    try_count = 12
    while try_count > 0:
        respond = get_webhook_sent_request(rq_driver)
        if respond["status"] == "Expired":
            break
        sleep(SLEEP_DURATION)

    rq_driver.close()
    if try_count == 0:
        raise Exception("Could not get webhook")

    assert respond["reference"] == order["reference"]
    assert respond["status"] == "Expired"


def test_check_order_becomes_completed():
    driver = webdriver.Chrome()
    driver.maximize_window()
    login(driver)
    api_key = get_api_key(driver)
    shop_id = get_shop_id(driver)

    rq_driver, webhook_url = generate_request_catcher()
    set_hooker_url(driver, webhook_url)

    order = create_order_print_details(shop_id=shop_id, api_key=api_key)

    address, value, expire = create_payment(driver, order["id"], COIN)
    try:
        pay_result = pay_order(address, value)
    except HTTPError as e:
        print("Could not complete transaction")
        raise e

    assert "tx_hash" in pay_result

    status = "Pending"
    while status != "Expired":
        status = get_order_status(driver, order["reference"])
        if status == "Completed":
            break
        sleep(SLEEP_DURATION)

    driver.close()
    assert status == "Completed"

    respond = {"status": "Pending"}
    while respond["status"] != "Expired":
        respond = get_webhook_sent_request(rq_driver)
        if respond["status"] == "Completed":
            break
        sleep(SLEEP_DURATION)

    rq_driver.close()
    assert respond["reference"] == order["reference"]
    assert respond["status"] == "Completed"


if __name__ == "__main__":
    rq_driver = generate_request_catcher()
    # sleep(3)

    gateway_driver = webdriver.Chrome()
    # gateway_driver = webdriver.Firefox()
    gateway_driver.maximize_window()

    login(gateway_driver)
    api_key = get_api_key(gateway_driver)
    print(f"API Key: {api_key}")

    # set request catcher url in profile
    rq_driver, webhook_url = generate_request_catcher()
    set_hooker_url(gateway_driver, webhook_url)

    # get shop id
    shop_id = get_shop_id(gateway_driver)
    print(f"Shop ID: {shop_id}")

    # print("Checking order becomes [New]")
    # check_order_becomes_new(driver=gateway_driver, shop_id=shop_id, api_key=api_key)

    # print("Checking order becomes [Pending]")
    # check_order_becomes_pending(driver=gateway_driver, shop_id=shop_id, api_key=api_key)

    # print("Checking order becomes [Expired]")
    # check_order_becomes_expired(driver=gateway_driver, shop_id=shop_id, api_key=api_key)

    # print("Checking order becomes [Completed]")
    # check_order_becomes_completed(driver=gateway_driver, shop_id=shop_id, api_key=api_key)

    sleep(SLEEP_DURATION * 2)
    gateway_driver.close()
    # rq_driver.close()
