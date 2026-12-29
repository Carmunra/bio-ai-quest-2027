Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
electronExe = appDir & "\node_modules\electron\dist\electron.exe"

If Not fso.FileExists(electronExe) Then
    MsgBox "Electron nao encontrado em:" & vbCrLf & electronExe & vbCrLf & vbCrLf & "Execute 'npm install' na pasta do aplicativo.", vbExclamation, "Roadmap 2027"
    WScript.Quit 1
End If

WshShell.CurrentDirectory = appDir
WshShell.Run """" & electronExe & """ """ & appDir & """", 1, False
