#!/bin/sh
set -e

echo "Starting backend..."
# Eventually we can add DB migration steps here like:
node dist/db/migrate.js

# Start the node server
exec npm run start
