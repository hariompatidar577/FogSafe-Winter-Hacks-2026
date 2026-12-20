$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$java = "java"
$javac = "javac"
if ($env:JAVA_HOME) {
    $java = Join-Path $env:JAVA_HOME "bin\java.exe"
    $javac = Join-Path $env:JAVA_HOME "bin\javac.exe"
}
& $java -version
& $javac --release 17 -d out src/main/java/fogsafe/App.java src/main/java/fogsafe/Risk.java src/test/java/fogsafe/RiskTest.java
if ($LASTEXITCODE -ne 0) { throw "Compilation failed" }
& $java -cp out fogsafe.RiskTest
if ($LASTEXITCODE -ne 0) { throw "Tests failed" }
& $java -cp out fogsafe.App
