#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
until node -e "
const net = require('net');
const client = net.createConnection({ host: process.env.DB_HOST || 'db', port: process.env.DB_PORT || 5432 });
client.on('connect', () => { client.destroy(); process.exit(0); });
client.on('error', () => { client.destroy(); process.exit(1); });
" 2>/dev/null; do
  echo "  Not ready yet, retrying in 2s..."
  sleep 2
done

echo "Running database migrations..."
node_modules/.bin/typeorm migration:run -d dist/database/data-source.js

echo "Running seed..."
node dist/database/seeds/admin.seed.js

echo "Starting application..."
exec node dist/main
