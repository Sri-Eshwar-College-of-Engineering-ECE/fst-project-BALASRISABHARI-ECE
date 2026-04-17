const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
  const defaultClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    await defaultClient.connect();
    console.log('Connected to default postgres db.');
    const res = await defaultClient.query("SELECT 1 FROM pg_database WHERE datname='disaster_relief'");
    if (res.rowCount === 0) {
      console.log('Creating database disaster_relief...');
      await defaultClient.query('CREATE DATABASE disaster_relief');
      console.log('Database created.');
    } else {
      console.log('Database disaster_relief already exists.');
    }
  } catch (err) {
    console.error('Error creating database:', err.message);
  } finally {
    await defaultClient.end();
  }

  const appClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'disaster_relief',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    await appClient.connect();
    console.log('Connected to disaster_relief db.');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await appClient.query(schemaSql);
    console.log('Schema executed successfully.');
  } catch (err) {
    console.error('Error executing schema:', err.message);
  } finally {
    await appClient.end();
  }
}

setup();
