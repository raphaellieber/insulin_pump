# Reads each scene's text with the Hebrew Windows voice and writes one WAV per scene.
param([Parameter(Mandatory)][string]$Scenes, [Parameter(Mandatory)][string]$OutDir)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$synth.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq 'he-IL' } | Select-Object -First 1
if (-not $synth.Voice) { throw 'No Hebrew voice is installed.' }
$synth.Options.SpeakingRate = 0.95
foreach ($scene in (Get-Content -Raw -Encoding UTF8 $Scenes | ConvertFrom-Json)) {
  $task = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($synth.SynthesizeTextToStreamAsync($scene.text)))
  $task.Wait()
  $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($task.Result)
  $out = [System.IO.File]::Create((Join-Path $OutDir "$($scene.id).wav"))
  $in.CopyTo($out); $out.Close(); $in.Close()
}
