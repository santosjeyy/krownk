@echo off
echo.
echo  ==========================================
echo    KROWNK -- Iniciando Sistema
echo  ==========================================
echo.

echo Instalando dependencias do backend...
cd backend
call npm install
cd ..

echo Instalando dependencias do frontend...
cd frontend
call npm install
cd ..

echo.
echo Dependencias instaladas com sucesso!
echo.
echo Para iniciar o projeto, abra 2 terminais:
echo.
echo   Terminal 1 (Backend):
echo   cd backend  e  npm start
echo.
echo   Terminal 2 (Frontend):
echo   cd frontend  e  npm run dev
echo.
echo   Acesse: http://localhost:3000
echo   Admin:  http://localhost:3000/admin/login
echo.
pause
