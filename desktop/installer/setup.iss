#define AppName "E-imzo Avto-parol"
#define AppVer "1.5.0"
#define AppExe "E-imzo Avto-parol.exe"

[Setup]
AppId={{B3F1C2A4-7D5E-4A19-8E26-5C0D9A71E3F2}
AppName={#AppName}
AppVersion={#AppVer}
DefaultDirName={autopf}\EimzoAvtoParol
DefaultGroupName={#AppName}
OutputBaseFilename=EimzoAvtoParol-Setup-{#AppVer}
OutputDir=Output
SetupIconFile=..\assets\icon.ico
WizardImageFile=..\assets\sidebar.bmp
WizardSmallImageFile=..\assets\small.bmp
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern
CloseApplications=no

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"

[Messages]
SetupWindowTitle=O'rnatish - %1
SetupAppTitle=O'rnatish
ButtonBack=< &Orqaga
ButtonNext=&Keyingi >
ButtonInstall=&O'rnatish
ButtonCancel=Bekor qilish
ButtonFinish=&Tugatish
ButtonBrowse=&Tanlash...
WizardReady=O'rnatishga tayyor
ReadyLabel1=%1 ni kompyuteringizga o'rnatishga tayyor.
FinishedHeadingLabel=O'rnatish tugadi
FinishedLabelNoIcons=%1 o'rnatildi.
FinishedLabel=%1 o'rnatildi.%n%nChiqish uchun "Tugatish" ni bosing.
ClickFinish=Chiqish uchun "Tugatish" ni bosing.
ExitSetupTitle=O'rnatishdan chiqish
ExitSetupMessage=O'rnatish tugallanmadi. Hozir chiqsangiz, dastur o'rnatilmaydi.%n%nChiqishni xohlaysizmi?

[Tasks]
Name: "desktopicon"; Description: "Ish stolida yorliq yaratish"; GroupDescription: "Qo'shimcha vazifalar:"; Flags: checkedonce
Name: "autostart"; Description: "Autostart (Windows)"; GroupDescription: "Qo'shimcha vazifalar:"

[Files]
Source: "..\dist\win-unpacked\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"; Tasks: desktopicon

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "{#AppName}"; ValueData: """{app}\{#AppExe}"" --hidden"; Tasks: autostart; Flags: uninsdeletevalue

[Run]
Filename: "{app}\{#AppExe}"; Description: "Launch {#AppName}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/F /T /IM ""{#AppExe}"""; Flags: runhidden; RunOnceId: "KillApp"

[Code]
procedure KillApp();
var rc, i: Integer;
begin
  for i := 1 to 4 do
  begin
    Exec(ExpandConstant('{sys}\taskkill.exe'), '/F /T /IM "{#AppExe}"', '', SW_HIDE, ewWaitUntilTerminated, rc);
    Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'), '-NoProfile -WindowStyle Hidden -Command "Get-Process | Where-Object { $_.Path -like ''*\EimzoAvtoParol\*'' -and $_.Id -ne $PID } | Stop-Process -Force"', '', SW_HIDE, ewWaitUntilTerminated, rc);
    Sleep(1000);
  end;
end;

function InitializeSetup(): Boolean;
begin
  KillApp();
  Result := True;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  KillApp();
  Result := '';
end;

function InitializeUninstall(): Boolean;
begin
  KillApp();
  Result := True;
end;
