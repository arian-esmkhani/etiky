ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

CREATE TABLE otp_codes (
    number     VARCHAR(11) NOT NULL,
    purpose    VARCHAR(10) NOT NULL,
    code_hash  TEXT NOT NULL,
    attempts   SMALLINT NOT NULL DEFAULT 0,
    sent_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL,
    PRIMARY KEY (number, purpose)
);