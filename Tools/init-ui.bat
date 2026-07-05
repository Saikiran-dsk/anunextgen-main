@echo off
echo Initializing AnuNextGen-UI...
cd AnuNextGen-UI
call npm create vite@latest . -- --template react-ts
call npm install
call npm install -D tailwindcss postcss autoprefixer
call npx tailwindcss init -p
call npm install @monaco-editor/react lucide-react class-variance-authority clsx tailwind-merge shadcn-ui i18next react-i18next
echo UI Initialization Complete.
pause
