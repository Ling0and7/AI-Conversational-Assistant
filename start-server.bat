@echo off
chcp 65001 >nul
title AI Chat Server Starter

echo ==============================
echo 正在启动 AI 聊天服务器...
echo ==============================

:: ==============================
:: 检查 Ollama
:: ==============================

where ollama >nul 2>nul

if errorlevel 1 (
    echo.
    echo [错误] 未安装 Ollama
    echo 请先安装：https://ollama.com
    pause
    exit
)

echo.
echo [1/4] Ollama 已安装

:: ==============================
:: 检查 Ollama 是否已运行
:: ==============================

netstat -ano | findstr :11434 >nul

if errorlevel 1 (

    echo.
    echo [2/4] 正在启动 Ollama 服务...

    start "" cmd /k "ollama serve"

    timeout /t 5 >nul

) else (

    echo.
    echo [2/4] Ollama 服务已运行

)

:: ==============================
:: 检查模型
:: ==============================

echo.
echo [3/4] 检查 qwen2.5:14b 模型...

ollama list | findstr "qwen2.5:14b" >nul

if errorlevel 1 (

    echo.
    echo 未检测到 qwen2.5:14b
    echo 正在下载模型...
    ollama pull qwen2.5:14b

) else (

    echo 模型已存在

)

:: ==============================
:: 启动 Node 服务
:: ==============================

echo.
echo [4/4] 启动聊天服务器...

cd /d %~dp0server

echo.
echo 当前目录：%cd%

if not exist node_modules (
    echo.
    echo 正在安装依赖...
    npm install
)

echo.
echo ==============================
echo 启动 server.js
echo ==============================

node server.js

pause