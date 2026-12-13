# Subtitle Builder — مثبّت الويندوز
# بينسخ كل إضافة جنب هالملف (أي مجلد فيه CSXS\manifest.xml) لمجلد إضافات بريمير الخاص بالمستخدم،
# وبيفعّل PlayerDebugMode عشان بريمير يقبل الإضافة. ما بيحتاج صلاحيات مدير.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$rtl = [System.Windows.Forms.MessageBoxOptions]::RtlReading -bor [System.Windows.Forms.MessageBoxOptions]::RightAlign

function Say([string]$text, [string]$buttons = 'OK', [string]$icon = 'Information') {
  return [System.Windows.Forms.MessageBox]::Show($text, 'Subtitle Builder', $buttons, $icon, 'Button1', $rtl)
}
function Get-BundleId([string]$dir) {
  try { return ([xml](Get-Content -LiteralPath (Join-Path $dir 'CSXS\manifest.xml') -Raw -Encoding UTF8)).ExtensionManifest.ExtensionBundleId } catch { return '' }
}
function Get-MenuName([string]$dir) {
  try {
    $x = [xml](Get-Content -LiteralPath (Join-Path $dir 'CSXS\manifest.xml') -Raw -Encoding UTF8)
    return ($x.SelectNodes('//Menu') | Select-Object -First 1).InnerText
  } catch { return '' }
}

try {
  $here = $PSScriptRoot
  $destRoot = Join-Path $env:APPDATA 'Adobe\CEP\extensions'

  # 1) الإضافات اللي جنب المثبّت
  $srcs = @(Get-ChildItem -LiteralPath $here -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'CSXS\manifest.xml') })
  if ($srcs.Count -eq 0) {
    Say 'ما لقيت ملفات الأداة جنب المثبّت. تأكد إنك فكّيت ملف الـ ZIP كامل (Extract All) وإن مجلد الأداة بنفس المكان.' 'OK' 'Warning' | Out-Null
    exit 1
  }

  # 2) بريمير لازم يكون مسكّر
  while (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like 'Adobe Premiere Pro*' }) {
    $r = Say 'بريمير مفتوح. سكّره (واحفظ شغلك أول)، وبعدين اضغط OK. أو Cancel للإلغاء.' 'OKCancel' 'Warning'
    if ($r -ne 'OK') { exit 0 }
  }

  New-Item -ItemType Directory -Force -Path $destRoot | Out-Null
  $menus = @()
  foreach ($src in $srcs) {
    $bid = Get-BundleId $src.FullName
    $dest = Join-Path $destRoot $src.Name
    # لو الأداة مثبّتة من قبل باسم مجلد ثاني، منحدّث نفس المجلد بدل ما نعمل نسخة ثانية
    if ($bid) {
      foreach ($e in (Get-ChildItem -LiteralPath $destRoot -Directory -ErrorAction SilentlyContinue)) {
        if ((Test-Path -LiteralPath (Join-Path $e.FullName 'CSXS\manifest.xml')) -and ((Get-BundleId $e.FullName) -eq $bid)) { $dest = $e.FullName; break }
      }
    }
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    # النسخ فوق الموجود بدون ما نمسح أي ملف إضافي بالمجلد (robocopy موجود بكل نسخ ويندوز)
    & robocopy.exe $src.FullName $dest /E /XF .debug /R:2 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed ($LASTEXITCODE)" }
    $dbg = Join-Path $dest '.debug'
    if (Test-Path -LiteralPath $dbg) { Remove-Item -LiteralPath $dbg -Force }   # ما في أدوات مطوّر على أجهزة الموظفين
    Get-ChildItem -LiteralPath $dest -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
    $m = Get-MenuName $src.FullName
    if ($m) { $menus += $m }
  }

  # 3) السماح لبريمير بتشغيل الإضافات غير الموقّعة (كل الإصدارات من 2019 لليوم)
  foreach ($v in 8..14) {
    $k = "HKCU:\Software\Adobe\CSXS.$v"
    New-Item -Path $k -Force | Out-Null
    New-ItemProperty -Path $k -Name 'PlayerDebugMode' -Value '1' -PropertyType String -Force | Out-Null
  }

  $menu = if ($menus.Count) { $menus -join '، ' } else { 'Subtitle Builder' }
  Say ("تم التثبيت ✓`n`nافتح بريمير، ومن القائمة فوق: Window ← Extensions ← " + $menu + "`n`nأول مرة بتفتح الأداة رح تطلب منك تكتب اسمك وتبعت طلب تفعيل.") | Out-Null
  exit 0
} catch {
  Say ("صار خطأ بالتثبيت:`n" + $_.Exception.Message + "`n`nابعت صورة من هالرسالة للمسؤول.") 'OK' 'Error' | Out-Null
  exit 1
}
