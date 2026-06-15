ñ# Demo Launcher - Runs all mock services
# No Docker, No LLMs, No heavy dependencies needed

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Crypto Trading Bot - DEMO MODE" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Installing minimal dependencies..." -ForegroundColor Yellow

# Install only what we need
python -m pip install --quiet fastapi uvicorn httpx python-dotenv pydantic

Write-Host "Starting services in separate windows..." -ForegroundColor Green
Write-Host ""

# Start services in minimized windows
Write-Host "[1/6] Starting News Agent (Mock)..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\project\crypto-bot; python agents/news_agent/main_mock.py" -WindowStyle Minimized

Start-Sleep -Seconds 1

Write-Host "[2/6] Starting Order Book Agent (Mock)..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\project\crypto-bot; python agents/orderbook_agent/main_mock.py" -WindowStyle Minimized

Start-Sleep -Seconds 1

Write-Host "[3/6] Starting On-Chain Agent (Mock)..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\project\crypto-bot; python agents/onchain_agent/main_mock.py" -WindowStyle Minimized

Start-Sleep -Seconds 1

Write-Host "[4/6] Starting Risk Agent (Mock)..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\project\crypto-bot; python agents/risk_agent/main_mock.py" -WindowStyle Minimized

Start-Sleep -Seconds 1

Write-Host "[5/6] Starting Execution Service (Mock)..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd d:\project\crypto-bot; python execution/main_mock.py" -WindowStyle Minimized

Start-Sleep -Seconds 2

Write-Host "[6/6] Starting Orchestrator..." -ForegroundColor Gray
$env:PYTHONPATH = "d:\project\crypto-bot"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PYTHONPATH='d:\project\crypto-bot'; cd d:\project\crypto-bot; python -m uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000" -WindowStyle Minimized

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "  ALL SERVICES STARTED!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Dashboard: http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services running in minimized windows:" -ForegroundColor Yellow
Write-Host "  - News Agent:       http://localhost:8001" -ForegroundColor Gray
Write-Host "  - Order Book Agent: http://localhost:8002" -ForegroundColor Gray
Write-Host "  - On-Chain Agent:   http://localhost:8003" -ForegroundColor Gray
Write-Host "  - Risk Agent:       http://localhost:8004" -ForegroundColor Gray
Write-Host "  - Execution:        http://localhost:8010" -ForegroundColor Gray
Write-Host "  - Orchestrator:     http://localhost:8000" -ForegroundColor Gray
Write-Host ""
Write-Host "To stop: Close the minimized PowerShell windows" -ForegroundColor Red
Write-Host ""
Write-Host "Opening dashboard in browser..." -ForegroundColor Green
Start-Sleep -Seconds 2
Start-Process "http://localhost:8000"
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
µ *cascade08µ…*cascade08…ã *cascade08ãó*cascade08óö *cascade08öõ*cascade08õÏ *cascade08ÏÓ*cascade08ÓÔ *cascade08ÔÛ*cascade08ÛÙ *cascade08Ù¯*cascade08¯˘ *cascade08˘˝*cascade08˝ˇ *cascade08ˇÖ*cascade08ÖÜ *cascade08Üá*cascade08áâ *cascade08âã*cascade08ãå *cascade08åì*cascade08ìî *cascade08îõ*cascade08õú *cascade08úü*cascade08ü† *cascade08†£*cascade08£• *cascade08•®*cascade08®Ω *cascade08Ωæ*cascade08æ‰ *cascade08‰¸*cascade08¸˛ *cascade08˛ñ*cascade08ñÓ *cascade08Ó˜*cascade08˜¯ *cascade08¯Ä*cascade08ÄÇ *cascade08ÇÉ*cascade08ÉÑ *cascade08Ñã*cascade08ãå *cascade08åç*cascade08çé *cascade08éí*cascade08íì *cascade08ìô*cascade08ôö *cascade08öõ*cascade08õú *cascade08úù*cascade08ùû *cascade08û†*cascade08†¢ *cascade08¢•*cascade08•ß *cascade08ß™*cascade08™ø *cascade08ø¿*cascade08¿Î *cascade08ÎÉ	*cascade08É	Ö	 *cascade08Ö	ù	*cascade08ù	Û	 *cascade08Û	ı	*cascade08ı	ˆ	 *cascade08ˆ	˙	*cascade08˙	˚	 *cascade08˚	ˇ	*cascade08ˇ	Ä
 *cascade08Ä
É
*cascade08É
Ñ
 *cascade08Ñ
Ö
*cascade08Ö
Ü
 *cascade08Ü
å
*cascade08å
ç
 *cascade08ç
é
*cascade08é
ê
 *cascade08ê
í
*cascade08í
ì
 *cascade08ì
ö
*cascade08ö
õ
 *cascade08õ
¢
*cascade08¢
£
 *cascade08£
¶
*cascade08¶
ß
 *cascade08ß
™
*cascade08™
¨
 *cascade08¨
Ø
*cascade08Ø
ƒ
 *cascade08ƒ
≈
*cascade08≈
Ó
 *cascade08Ó
Ü*cascade08Üà *cascade08à†*cascade08†Ú *cascade08Ú˚*cascade08˚¸ *cascade08¸Ñ*cascade08ÑÜ *cascade08Üá*cascade08áà *cascade08àè*cascade08èê *cascade08êë*cascade08ëì *cascade08ìö*cascade08öõ *cascade08õü*cascade08ü† *cascade08†°*cascade08°¢ *cascade08¢§*cascade08§¶ *cascade08¶©*cascade08©´ *cascade08´Æ*cascade08Æ√ *cascade08√ƒ*cascade08ƒÍ *cascade08ÍÇ*cascade08ÇÑ *cascade08Ñú*cascade08úı *cascade08ıˆ*cascade08ˆ˘ *cascade08˘¸*cascade08¸˝ *cascade08˝á*cascade08áà *cascade08àé*cascade08éè *cascade08èê*cascade08êí *cascade08íî*cascade08îï *cascade08ïú*cascade08úù *cascade08ù§*cascade08§• *cascade08•®*cascade08®© *cascade08©¨*cascade08¨Æ *cascade08Æ±*cascade08±∆ *cascade08∆«*cascade08«Â *cascade08Â˝*cascade08˝ñ *cascade08ñó*cascade08óè *cascade08èë*cascade08ëí *cascade08í°*cascade08°£ *cascade08£§*cascade08§• *cascade08•¨*cascade08¨≠ *cascade08≠Æ*cascade08ÆØ *cascade08Ø≥*cascade08≥¥ *cascade08¥∫*cascade08∫ª *cascade08ªº*cascade08ºΩ *cascade08Ωæ*cascade08æø *cascade08ø¡*cascade08¡√ *cascade08√∆*cascade08∆» *cascade08»⁄*cascade08⁄Ô *cascade08ÔÒ*cascade08ÒÚ *cascade08ÚÙ*cascade08Ùä *cascade08äã*cascade08ãŒ *cascade08ŒÊ*cascade08ÊÜ *cascade08Üâ*cascade08âä *cascade08äç*cascade08ç˜ *cascade08˜î*cascade08î´ *cascade08´Æ*cascade08ÆØ *cascade08Ø≥*cascade08≥∂ *cascade08∂π*cascade08πª *cascade08ª«*cascade08«» *cascade08»…*cascade08…  *cascade08 –*cascade08–” *cascade08”‘*cascade08‘’ *cascade08’Ÿ*cascade08ŸÅ *cascade08ÅÇ*cascade08ÇÑ *cascade08Ñä*cascade08äå *cascade08åê*cascade08êî *cascade08îú*cascade08úù *cascade08ùû*cascade08ûü *cascade08ü°*cascade08°¢ *cascade08¢•*cascade08•¶ *cascade08¶ß*cascade08ß® *cascade08®≠*cascade08≠Æ *cascade08Æ±*cascade08±≥ *cascade08≥æ*cascade08æø *cascade08øƒ*cascade08ƒ€ *cascade08€‹*cascade08‹ﬁ *cascade08ﬁ‡*cascade08‡· *cascade08·Ù*cascade08Ùı *cascade08ı¯*cascade08¯˘ *cascade08˘É*cascade08É† *cascade08†Æ*cascade08Æ± *cascade08±µ*cascade08µ∂ *cascade08∂π*cascade08π∫ *cascade08∫º*cascade08ºΩ *cascade08Ω¡*cascade08¡◊ *cascade08◊€*cascade08€ﬁ *cascade08ﬁ‚*cascade08‚„ *cascade08„‰*cascade08‰Í *cascade08Íı*cascade08ıˆ *cascade08ˆ˜*cascade08˜¯ *cascade08¯¸*cascade08¸˝ *cascade08˝˛*cascade08˛ˇ *cascade08ˇÇ*cascade08ÇÉ *cascade08ÉÖ*cascade08ÖÜ *cascade08Üá*cascade08áà *cascade08àä*cascade08äã *cascade08ãå*cascade08åç *cascade08çë*cascade08ëí *cascade08íî*cascade08îñ *cascade082&file:///d:/project/crypto-bot/demo.ps1