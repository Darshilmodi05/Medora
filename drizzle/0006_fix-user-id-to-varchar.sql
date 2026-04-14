ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_user_id_users_id_fk;
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_user_id_users_id_fk;

ALTER TABLE users ALTER COLUMN id TYPE varchar(255);
ALTER TABLE sessions ALTER COLUMN user_id TYPE varchar(255);
ALTER TABLE appointments ALTER COLUMN user_id TYPE varchar(255);

ALTER TABLE sessions
ADD CONSTRAINT sessions_user_id_users_id_fk
FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE appointments
ADD CONSTRAINT appointments_user_id_users_id_fk
FOREIGN KEY (user_id) REFERENCES users(id);
