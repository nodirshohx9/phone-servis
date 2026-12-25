# Phone Servis: GitHub, server va Vercel'ga joylash. Bir marta ishga tushiriladi, qayta ishga tushirsa ham bo'ladi.
# Ishga tushirish: powershell -ExecutionPolicy Bypass -File joylash.ps1
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$Akkaunt = 'nodirshohx9'
$Repo = "$Akkaunt/phone-servis"
$Dizayn = Join-Path ([Environment]::GetFolderPath('Desktop')) 'phone servis'

function Tekshir($xabar) { if ($LASTEXITCODE -ne 0) { throw $xabar } }
function Bormi($nom) { [bool](Get-Command $nom -ErrorAction SilentlyContinue) }

foreach ($d in 'git', 'gh', 'node', 'npx') {
    if (-not (Bormi $d)) { throw "'$d' dasturi topilmadi. Avval uni o'rnating (gh: winget install GitHub.cli)." }
}

# 1. Ikonka: papkadagi rasmni 512x512 PNG qilib olamiz
$rasm = Get-ChildItem $Dizayn -File -ErrorAction SilentlyContinue |
    Where-Object { $_.BaseName -match 'ikon|icon' -and $_.Extension -match '^\.(png|jpe?g|bmp)$' } | Select-Object -First 1
if ($rasm) {
    Add-Type -AssemblyName System.Drawing
    New-Item icon -ItemType Directory -Force | Out-Null
    $asl = [Drawing.Image]::FromFile($rasm.FullName)
    $yangi = New-Object Drawing.Bitmap 512, 512
    $g = [Drawing.Graphics]::FromImage($yangi)
    $g.InterpolationMode = 'HighQualityBicubic'
    $k = [Math]::Min(512 / $asl.Width, 512 / $asl.Height)
    $w = [int]($asl.Width * $k); $h = [int]($asl.Height * $k)
    $g.DrawImage($asl, [int]((512 - $w) / 2), [int]((512 - $h) / 2), $w, $h)
    $yangi.Save((Join-Path $PSScriptRoot 'icon\icon.png'), [Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $yangi.Dispose(); $asl.Dispose()
    Copy-Item icon\icon.png site\logo.png -Force
    $sayt = Join-Path $PSScriptRoot 'site\index.html'
    $matn = [IO.File]::ReadAllText($sayt).Replace('src="icon.svg"', 'src="logo.png"').Replace('href="icon.svg"', 'href="logo.png"')
    [IO.File]::WriteAllText($sayt, $matn)
    Write-Host "Ikonka olindi: $($rasm.Name)"
} else { Write-Host "Ikonka rasmi topilmadi, tayyor ko'k ikonka ishlatiladi." }

# 2. GitHub
$ErrorActionPreference = 'Continue'
gh auth status *> $null
$kirgan = $LASTEXITCODE -eq 0
$ErrorActionPreference = 'Stop'
if (-not $kirgan) { gh auth login --hostname github.com --web --git-protocol https --scopes workflow; Tekshir 'GitHub akkauntiga kirilmadi' }
$kim = gh api user --jq .login
if ($kim -ne $Akkaunt) { throw "GitHub'da '$kim' ochiq. 'gh auth login' bilan '$Akkaunt' akkauntiga kiring." }
$ErrorActionPreference = 'Continue'
$holat = gh auth status 2>&1 | Out-String
$ErrorActionPreference = 'Stop'
if ($holat -notmatch 'workflow') { gh auth refresh --hostname github.com --scopes workflow; Tekshir 'GitHub ruxsati yangilanmadi' }
gh auth setup-git

if (-not (Test-Path .git)) { git init -b main; Tekshir 'git init bajarilmadi' }
git config user.name $Akkaunt
git config user.email "$Akkaunt@users.noreply.github.com"
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -q -m 'Phone Servis'; Tekshir 'Commit bajarilmadi' }

$ErrorActionPreference = 'Continue'
gh repo view $Repo *> $null
$bor = $LASTEXITCODE -eq 0
$ErrorActionPreference = 'Stop'
if (-not $bor) {
    $j = Read-Host "Kod $Repo nomi bilan OCHIQ joylanadi (yuklab olish ishlashi uchun kerak). Davom etilsinmi? (ha/yo'q)"
    if ($j -ne 'ha') { return }
    gh repo create $Repo --public --description 'Phone Servis - shifrlangan shaxsiy chat'; Tekshir 'Repozitoriy yaratilmadi'
}
if (-not (git remote)) { git remote add origin "https://github.com/$Repo.git" }
git push -u origin main; Tekshir 'Kod yuklanmadi'

# 3. APK imzo kaliti. DIQQAT: maxfiy papkasini saqlab qo'ying, yo'qolsa APK yangilanmaydi.
if (-not (Test-Path maxfiy\imzo.p12)) {
    $openssl = @("$env:ProgramFiles\Git\usr\bin\openssl.exe", "$env:LOCALAPPDATA\Programs\Git\usr\bin\openssl.exe") |
        Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $openssl) { throw "openssl topilmadi. Git for Windows dasturini o'rnating." }
    New-Item maxfiy -ItemType Directory -Force | Out-Null
    $bayt = New-Object byte[] 24
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bayt)
    $parol = ([BitConverter]::ToString($bayt)).Replace('-', '').ToLower()
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'maxfiy\parol.txt'), $parol)
    $ErrorActionPreference = 'Continue'
    $env:MSYS_NO_PATHCONV = '1'
    & $openssl req -x509 -newkey rsa:2048 -nodes -days 10950 -subj '/CN=Phone Servis' -keyout maxfiy\kalit.pem -out maxfiy\sert.pem 2>$null
    $a = $LASTEXITCODE
    & $openssl pkcs12 -export -name phoneservis -inkey maxfiy\kalit.pem -in maxfiy\sert.pem -out maxfiy\imzo.p12 -passout file:maxfiy/parol.txt 2>$null
    $b = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    Remove-Item maxfiy\*.pem -ErrorAction SilentlyContinue
    if ($a -or $b) { Remove-Item maxfiy\imzo.p12 -ErrorAction SilentlyContinue; throw 'Imzo kaliti yaratilmadi' }
}
$parol = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'maxfiy\parol.txt'))
$p12 = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $PSScriptRoot 'maxfiy\imzo.p12')))
$p12 | gh secret set KEYSTORE_BASE64 --repo $Repo; Tekshir 'Kalit saqlanmadi'
gh secret set KEYSTORE_PASSWORD --repo $Repo --body $parol; Tekshir 'Parol saqlanmadi'

# 4. Chat serveri (Render)
$royxat = gh variable list --repo $Repo --json name,value | Out-String | ConvertFrom-Json
$server = ($royxat | Where-Object { $_.name -eq 'SERVER_URL' }).value
if (-not $server) {
    Write-Host "`nHozir Render sayti ochiladi. GitHub bilan kirib, 'Apply' tugmasini bosing."
    Write-Host "Server tayyor bo'lgach: manzilini shu yerga yozing, Environment bo'limidagi ADMIN_KEY esa EXE ilovaga kirish kaliti."
    Start-Process "https://render.com/deploy?repo=https://github.com/$Repo"
    $server = (Read-Host 'Server manzili (masalan https://phone-servis.onrender.com)').Trim().TrimEnd('/')
    if ($server -notmatch '^(https|wss)://[\w.-]+(:\d+)?$') { throw "Manzil noto'g'ri" }
    gh variable set SERVER_URL --repo $Repo --body ($server -replace '^https', 'wss'); Tekshir 'Manzil saqlanmadi'
}

# 5. EXE va APK yig'ish
gh workflow run release.yml --repo $Repo; Tekshir "Yig'ish boshlanmadi"
Start-Sleep 8
$id = gh run list --repo $Repo --workflow release.yml --limit 1 --json databaseId --jq '.[0].databaseId'
Write-Host "Ilovalar yig'ilmoqda, kuting..."
gh run watch $id --repo $Repo --exit-status; Tekshir "Yig'ishda xato chiqdi: https://github.com/$Repo/actions"

# 6. Yuklab olish sayti (Vercel)
if (-not (Test-Path site\.vercel)) { npx --yes vercel@latest login; Tekshir 'Vercel akkauntiga kirilmadi' }
npx --yes vercel@latest link --cwd site --project phone-servis --yes; Tekshir 'Vercel loyihasi yaratilmadi'
npx --yes vercel@latest deploy --cwd site --prod --yes; Tekshir 'Sayt joylanmadi'
Write-Host "`nTayyor. Sayt manzili yuqorida ko'rsatilgan." -ForegroundColor Green
