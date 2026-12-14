// Watches for the E-IMZO password dialog (Windows only) via a long-running PowerShell
// process and types the saved password into it. No network access is used anywhere.
const { spawn, execFile } = require('child_process');
const EventEmitter = require('events');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Scripts run from real .ps1 files: passing multi-line scripts via -Command is fragile on Windows.
function scriptFile(name, body) {
  const f = path.join(os.tmpdir(), name);
  fs.writeFileSync(f, '\ufeff' + body, 'utf8');
  return f;
}
const PS_ARGS = f => ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', f];

const WATCH_PS = String.raw`
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
Add-Type @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public class W {
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EP p, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll", EntryPoint="GetWindowRect")] public static extern bool GetRect(IntPtr h, out RECT r);
  public static List<string> All() { var r = new List<string>();
    EnumWindows((h,l)=>{ if(IsWindowVisible(h)){ var s=new StringBuilder(256); GetWindowText(h,s,256); if(s.Length>0){ uint pid; GetWindowThreadProcessId(h,out pid); r.Add(h.ToInt64()+"|"+pid+"|"+s);} } return true;},IntPtr.Zero); return r; }
}
"@
[W]::SetProcessDPIAware() | Out-Null
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFile,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
function Await($op,$type){ $m=([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name.StartsWith('IAsyncOperation') })[0].MakeGenericMethod($type); $t=$m.Invoke($null,@($op)); $t.Wait(-1) | Out-Null; $t.Result }
function Engine {
  $e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
  if (-not $e) { foreach ($c in 'en-US','ru','uz-Latn-UZ','en') { try { $l = New-Object Windows.Globalization.Language $c; $e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($l); if ($e) { break } } catch {} } }
  return $e
}
function OcrBmp($bmp) {
  $f = [System.IO.Path]::Combine($env:TEMP, 'eimzo_ocr.png'); $bmp.Save($f)
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f)) ([Windows.Storage.StorageFile])
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $sb = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $eng = Engine
  $res = Await ($eng.RecognizeAsync($sb)) ([Windows.Media.Ocr.OcrResult])
  $stream.Dispose(); Remove-Item $f -ErrorAction SilentlyContinue
  return $res.Text
}
function Scale($src, $x, $y, $w, $h, $k) {
  $dst = New-Object System.Drawing.Bitmap ([int]($w*$k)),([int]($h*$k))
  $g = [System.Drawing.Graphics]::FromImage($dst); $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0,0,$dst.Width,$dst.Height), $x, $y, $w, $h, [System.Drawing.GraphicsUnit]::Pixel); $g.Dispose()
  return $dst
}
function Ocr($h) {
  $out = ''
  try {
    $r = New-Object W+RECT; [W]::GetRect([IntPtr][int64]$h, [ref]$r) | Out-Null
    $w=$r.R-$r.L; $hh=$r.B-$r.T; if ($w -lt 50 -or $hh -lt 50) { return '' }
    $bmp = New-Object System.Drawing.Bitmap $w,$hh
    $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($r.L,$r.T,0,0,$bmp.Size); $g.Dispose()
    foreach ($job in @(@(0,0,$w,$hh,2), @(0,[int]($hh*0.12),$w,[int]($hh*0.42),3))) {
      try { $img = Scale $bmp $job[0] $job[1] $job[2] $job[3] $job[4]; $out += ' ' + (OcrBmp $img); $img.Dispose() } catch {}
      if ($out -match 'DS\d{9}') { break }
    }
    $bmp.Dispose()
  } catch {}
  return $out
}
$titles = $env:EIMZO_TITLES -split ';'
$self = [int]$env:EIMZO_SELF
$seen = @{}
while ($true) {
  foreach ($w in [W]::All()) {
    $p = $w.Split('|',3); $h=$p[0]; $procId=[int]$p[1]; $t=$p[2]
    if ($procId -eq $self -or $seen.ContainsKey($h)) { continue }
    $hit = $false; foreach ($x in $titles) { if ($x -and $t -like "*$x*") { $hit = $true } }
    if (-not $hit) { continue }
    $seen[$h] = $true
    $txt = ''
    try {
      $el = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr][int64]$h)
      $all = $el.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
      $txt = (($all | ForEach-Object { $_.Current.Name }) -join ' ') 
    } catch {}
    if ($txt -notmatch 'DS\d{9}') { Start-Sleep -Milliseconds 500; $txt = ($txt + ' ' + (Ocr $h)) -replace '\s+',' ' }
    $o = @{ hwnd = $h; title = $t; text = $txt } | ConvertTo-Json -Compress
    [Console]::Out.WriteLine($o); [Console]::Out.Flush()
  }
  # forget closed windows
  $cur = @{}; foreach ($w in [W]::All()) { $cur[$w.Split('|')[0]] = 1 }
  foreach ($k in @($seen.Keys)) { if (-not $cur.ContainsKey($k)) { $seen.Remove($k) } }
  Start-Sleep -Milliseconds 350
}`;

const TEST_PS = String.raw`
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
"PowerShell " + $PSVersionTable.PSVersion
try {
  $e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
  if (-not $e) { $l = New-Object Windows.Globalization.Language 'en-US'; $e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($l) }
  if ($e) { "OCR: ishlaydi (" + $e.RecognizerLanguage.LanguageTag + ")" } else { "OCR: til paketi yo'q" }
  "OCR tillari: " + (([Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | ForEach-Object { $_.LanguageTag }) -join ', ')
} catch { "OCR xatosi: " + $_.Exception.Message }
`;

class Monitor extends EventEmitter {
  constructor() { super(); this.proc = null; this.active = false; }

  start(titles) {
    if (process.platform !== 'win32' || this.proc) return;
    this.proc = spawn('powershell.exe', PS_ARGS(scriptFile('eimzo-watch.ps1', WATCH_PS)), {
      env: { ...process.env, EIMZO_TITLES: titles.join(';'), EIMZO_SELF: String(process.pid) }, windowsHide: true
    });
    this.active = true;
    this.proc.stderr.on('data', d => this.emit('log', 'Monitor xatosi: ' + d.toString().trim().slice(0, 300)));
    let buf = '';
    this.proc.stdout.on('data', d => {
      buf += d.toString();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (line.startsWith('{')) { try { this.emit('window', JSON.parse(line)); } catch {} }
      }
    });
    this.proc.on('exit', code => {
      this.emit('log', 'Monitor to\'xtadi (kod ' + code + ')'); this.proc = null; this.active = false; this.emit('state', false); });
    this.emit('state', true);
  }
  selfTest() {
    if (process.platform !== 'win32') return Promise.resolve('Windows emas: sinov mumkin emas');
    return new Promise(res => execFile('powershell.exe', PS_ARGS(scriptFile('eimzo-test.ps1', TEST_PS)), { windowsHide: true, timeout: 20000 },
      (err, out, se) => res((String(out || '') + (err ? '\n' + String(se || err.message).slice(0, 300) : '')).trim())));
  }
  stop() { if (this.proc) { this.proc.kill(); this.proc = null; } this.active = false; this.emit('state', false); }

  // Bring dialog to front and type password (+Enter). Password goes via env, never a command line.
  type(hwnd, password, enter) {
    if (process.platform !== 'win32') return Promise.resolve(false);
    const ps = String.raw`
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices;
public class F { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h,int c); [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, int f, int e); }
"@
if ($env:EIMZO_H -ne '0') { [F]::keybd_event(0x12,0,0,0); [F]::keybd_event(0x12,0,2,0); $h=[IntPtr][int64]$env:EIMZO_H; [F]::ShowWindow($h,9) | Out-Null; [F]::SetForegroundWindow($h) | Out-Null }
Start-Sleep -Milliseconds 250
$pw = $env:EIMZO_PW -replace '([+^%~(){}\[\]])','{$1}'
[System.Windows.Forms.SendKeys]::SendWait($pw)
if ($env:EIMZO_ENTER -eq '1') { Start-Sleep -Milliseconds 120; [System.Windows.Forms.SendKeys]::SendWait('{ENTER}') }`;
    return new Promise(res => execFile('powershell.exe', PS_ARGS(scriptFile('eimzo-type.ps1', ps)),
      { env: { ...process.env, EIMZO_H: String(hwnd), EIMZO_PW: password, EIMZO_ENTER: enter ? '1' : '0' }, windowsHide: true },
      (err, _o, stderr) => { if (err) this.emit('log', 'Yozish xatosi: ' + String(stderr || err.message).trim().slice(0, 300)); res(!err); }));
  }
}
module.exports = new Monitor();
