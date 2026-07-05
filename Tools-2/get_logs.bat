@echo off
docker logs --tail 200 anunextgen-suite-backend-suite-backend-1 > suite.log 2>&1
docker logs --tail 200 anunextgen-owner-backend-owner-backend-1 > owner.log 2>&1
echo Done.
