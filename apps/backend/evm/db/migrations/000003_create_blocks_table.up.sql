CREATE TABLE IF NOT EXISTS blocks (
    id INT PRIMARY KEY DEFAULT 1,
    height bigint NOT NULL,
    hash VARCHAR(256) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP,
    CONSTRAINT single_row_const CHECK (id = 1)
);
