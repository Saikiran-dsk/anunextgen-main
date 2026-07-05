@echo off
cd /d "c:\Users\ADMIN\Desktop\AnuNextGen\Tools-2\AnuNextGen-Portal"
echo Starting build... > build_out.txt
call node_modules\.bin\vite.cmd build >> build_out.txt 2>&1
echo Build finished with exit code %errorlevel% >> build_out.txt
if exist dist (
  echo dist folder created successfully >> build_out.txt
) else (
  echo dist folder NOT created >> build_out.txt
)
