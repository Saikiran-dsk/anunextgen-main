@echo off
echo Cleaning Owner DB...
docker exec -i anunextgen-owner-backend-owner-db-1 psql -U postgres -d anunextgen_owner < clean_owner.sql > owner_cleanup.log 2>&1

echo Cleaning Suite DB...
docker exec -i anunextgen-suite-backend-tenant-db-1 psql -U postgres -d anunextgen_suite < clean_suite.sql > suite_cleanup.log 2>&1

echo Cleanup execution finished.
