--1 Users table
create table if not exists users (
id SERIAL primary key,
email VARCHAR(255) unique not null ,
password_hash text not NULL,
name VARCHAR(100) not null,
created_at TIMESTAMP with TIME ZONE default CURRENT_TIMESTAMP
);