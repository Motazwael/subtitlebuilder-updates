# Subtitle Builder — مثبّت الويندوز
# بينسخ كل إضافة جنب هالملف (أي مجلد فيه CSXS\manifest.xml) لمجلد إضافات بريمير الخاص بالمستخدم،
# وبيفعّل PlayerDebugMode عشان بريمير يقبل الإضافة. ما بيحتاج صلاحيات مدير.
$ErrorActionPreference = 'Stop'
try {
  Add-Type -AssemblyName System.Windows.Forms
  $rtl = [System.Windows.Forms.MessageBoxOptions]::RtlReading -bor [System.Windows.Forms.MessageBoxOptions]::RightAlign
} catch {
  # سياسة الشركة ممكن تمنع النوافذ (Constrained Language Mode): منكتب السبب بدل ما تتسكّر النافذة بدون رسالة
  Write-Host "Subtitle Builder: Windows blocked the installer's dialogs: $($_.Exception.Message)"
  exit 1
}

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
  # مجلدات التثبيت لكل الجهاز (بتحتاج صلاحيات مدير)
  $sysRoots = @(@(${env:CommonProgramFiles(x86)}, $env:CommonProgramFiles) | Where-Object { $_ } |
    ForEach-Object { Join-Path $_ 'Adobe\CEP\extensions' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -Unique)
  $roots = @($destRoot)
  foreach ($r in $sysRoots) { if ($r -and $r -ne $destRoot) { $roots += $r } }

  function Same-File([string]$a, [string]$b) {
    if (-not (Test-Path -LiteralPath $a)) { return $true }
    if (-not (Test-Path -LiteralPath $b)) { return $false }
    return (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash
  }
  function Copy-To([string]$src, [string]$dest, [bool]$elevated) {
    if ($elevated) {
      # نسخة لكل الجهاز: ويندوز بيطلب موافقة المدير (UAC)
      $cmd = "/c robocopy `"$src`" `"$dest`" /E /XF .debug /R:2 /W:1 >nul & (if errorlevel 8 exit 8) & if exist `"$dest\.debug`" del /f /q `"$dest\.debug`""
      try { Start-Process -FilePath "$env:SystemRoot\System32\cmd.exe" -ArgumentList $cmd -Verb RunAs -Wait -WindowStyle Hidden | Out-Null } catch { return $false }
    } else {
      New-Item -ItemType Directory -Force -Path $dest | Out-Null
      # النسخ فوق الموجود بدون ما نمسح أي ملف إضافي بالمجلد (robocopy موجود بكل نسخ ويندوز)
      & robocopy.exe $src $dest /E /XF .debug /R:2 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { return $false }
      $dbg = Join-Path $dest '.debug'
      if (Test-Path -LiteralPath $dbg) { Remove-Item -LiteralPath $dbg -Force }   # ما في أدوات مطوّر على أجهزة الموظفين
      Get-ChildItem -LiteralPath $dest -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
    }
    # تأكيد إنه الملفات انكتبت فعلاً
    # كل ملف، مش بس ملف واحد: نسخ المدير ما منعرف نتيجته إلا بالمقارنة
    $base = (Get-Item -LiteralPath $src).FullName.TrimEnd('\')
    foreach ($sf in (Get-ChildItem -LiteralPath $base -Recurse -File | Where-Object { $_.Name -notin @('.debug', '.DS_Store') })) {
      if (-not (Same-File $sf.FullName (Join-Path $dest $sf.FullName.Substring($base.Length + 1)))) { return $false }
    }
    return $true
  }

  $menus = @()
  foreach ($src in $srcs) {
    $bid = Get-BundleId $src.FullName
    # لو الأداة مثبّتة من قبل (عند المستخدم أو لكل الجهاز) منحدّث كل نسخة بنفس الهوية بمكانها،
    # عشان ما يضل في نسخة قديمة بريمير ممكن يفتحها
    $targets = @()
    if ($bid) {
      foreach ($root in $roots) {
        foreach ($e in (Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue)) {
          if ((Test-Path -LiteralPath (Join-Path $e.FullName 'CSXS\manifest.xml')) -and ((Get-BundleId $e.FullName) -eq $bid)) {
            $targets += [pscustomobject]@{ Path = $e.FullName; Sys = ($root -ne $destRoot) }
          }
        }
      }
    }
    if ($targets.Count -eq 0) { $targets = @([pscustomobject]@{ Path = (Join-Path $destRoot $src.Name); Sys = $false }) }
    foreach ($t in $targets) {
      if (-not (Copy-To $src.FullName $t.Path $t.Sys)) {
        if ($t.Sys) { Say 'في نسخة قديمة من الأداة مثبّتة لكل المستخدمين، وما قدرت أحدّثها (بدها موافقة مدير الجهاز). جرّب مرة ثانية واضغط Yes، أو اطلب من المسؤول.' 'OK' 'Warning' | Out-Null }
        else { Say 'صار خطأ وأنا عم انسخ الأداة. جرّب مرة ثانية أو تواصل مع المسؤول.' 'OK' 'Error' | Out-Null }
        exit 1
      }
    }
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
