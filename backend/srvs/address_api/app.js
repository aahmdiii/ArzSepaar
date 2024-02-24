const express = require('express');
const logger = require('morgan');
const http = require("http");
const WAValidator = require("multicoin-address-validator");

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || '3000';

app.set('port', port);
app.use(logger('dev'));
app.use(express.json());
app.post(
    '/validate',
    function (
        req,
        res,
    ) {
        const valid = WAValidator.validate(
            req.body.address,
            req.body.symbol,
        );

        if (valid) {
            res.status(204);
            res.json();
        } else {
            res.status(400);
            res.json({
                "detail": "invalid address"
            });
        }
    }
);

server.listen(app.get("port"));
