@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(process.platform==='win32' && process.arch==='x64' && Number(process.versions.node.split('.')[0])>=24 ? 0 : 1)"
if errorlevel 1 (
  echo Instale Node.js 24 ou superior para Windows x64 com npm.
  goto erro
)
call npm.cmd ci --prefix Sistema --ignore-scripts --no-fund --no-audit
if errorlevel 1 goto erro
node scripts/setup.cjs %*
if errorlevel 1 goto erro
if not defined CI pause
exit /b 0
:erro
echo Falha na instalacao. Confira as mensagens acima.
if not defined CI pause
exit /b 1
