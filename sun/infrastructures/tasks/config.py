broker_url = 'amqp://guest:guest@localhost:5672/'

task_routes = {
    'sun.infrastructures.tasks.send_transaction_to_gateway': {
        'queue': 'gateway-transactions',
    },
    'sun.infrastructures.tasks.send_transaction_to_transporter': {
        'queue': 'transporter-transactions',
    },
}
