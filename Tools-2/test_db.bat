@echo off
set PGPASSWORD=password
docker exec -e PGPASSWORD=password anunextgen-owner-backend-owner-db-1 psql -U postgres -d anunextgen_owner -c "ALTER TABLE tenants ADD COLUMN IF NOT EXISTS active_users INTEGER DEFAULT 0 NOT NULL;" > db_fix.log 2>&1
echo Done.
