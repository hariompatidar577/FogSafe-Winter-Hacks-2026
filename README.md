# FogSafe

A winter commute planner for Indian students and everyday commuters. Built during Winter Hacks 2026 with Java and Amazon Corretto.

## Problem

Dense winter fog can make a planned commute difficult. A commuter may need a simple way to compare visibility at their preferred departure time with nearby hours. FogSafe turns city-level hourly visibility into understandable advisory categories and highlights the first later hour with a lower visibility-risk category.

## Features

- Seven-day hourly visibility forecasts for eight Indian cities using Open-Meteo (six hours displayed starting at the selected hour).
- Server-side visibility classification with explicit threshold and boundary checks.
- A comparison of later departure windows.
- Manual assessment and an explicitly labelled example for offline demonstrations.
- Actual Java runtime vendor/version shown in the application.

## Where AWS fits

Amazon Corretto 21, AWS's open-source distribution of OpenJDK, runs the HTTP backend and assessment logic. Corretto is explicitly listed as a permitted open-source tool on the Winter Hacks event page. The app runs locally on Corretto and does not require cloud deployment, AWS credentials or an AWS bill. A Dockerfile using the official `amazoncorretto:21` base image is included.

AWS documentation: https://docs.aws.amazon.com/corretto/latest/corretto-21-ug/downloads-list.html

## Architecture

```mermaid
flowchart TD
    B[Browser dashboard] -->|GET hourly visibility| W[Open-Meteo API]
    B -->|GET assessment| J[Java HTTP server on Amazon Corretto]
    J --> R[Visibility classification]
    R --> J
    J -->|JSON advisory| B
```

Java standard-library HTTP server, HTML, CSS and JavaScript. No database is necessary because assessments are stateless. No API key is required; the external forecast service requires internet and is subject to its terms.

## Run locally

Install Amazon Corretto 21. On Windows, install the MSI from the AWS documentation above, open PowerShell in the extracted project folder, and select the installed runtime:

```powershell
$env:JAVA_HOME = (Get-ChildItem 'C:\Program Files\Amazon Corretto' -Directory | Where-Object Name -Like 'jdk21*' | Select-Object -First 1).FullName
& "$env:JAVA_HOME\bin\java.exe" -version
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\run.ps1
```

The execution-policy flag applies only to this child PowerShell process. Review run.ps1 before executing. Alternatively compile and run manually:

```powershell
& "$env:JAVA_HOME\bin\javac.exe" --release 17 -d out src/main/java/fogsafe/App.java src/main/java/fogsafe/Risk.java src/test/java/fogsafe/RiskTest.java
& "$env:JAVA_HOME\bin\java.exe" -cp out fogsafe.RiskTest
& "$env:JAVA_HOME\bin\java.exe" -cp out fogsafe.App
```

Visit http://localhost:8080. Keep your terminal open. Stop with Ctrl+C.

Linux/macOS:

```bash
JAVA_HOME=/path/to/amazon-corretto-21 bash run.sh
```

Docker alternative (with Docker running):

```bash
docker build -t fogsafe .
docker run --rm -p 127.0.0.1:8080:8080 fogsafe
```

## Verify

1. Confirm header displays Amazon Corretto.
2. Example starts with 120 m and suggests 08:00, when visibility is 420 m.
3. Enter 30 m manually. It displays very dense fog.
4. Enter 1500 m. It displays lower visibility-related risk.
5. Select Indore, a future departure hour and Check forecast. The forecast should render if Open-Meteo is reachable.

The test class covers 14 threshold/invalid-input cases. The API is available at `GET /api/assess?visibility=120` and `GET /api/runtime`.

## Limitations

This is an educational hackathon prototype. It uses city-level model forecasts (not road-level observations), and a lower risk category is not a guarantee of safe travel. It does not predict accident risk, navigate a route, send notifications or issue official weather warnings. Follow official advisories and actual road conditions. Live forecast availability depends on Open-Meteo. Demo and manual readings are clearly distinguished from forecasts.

Weather attribution: https://open-meteo.com/

AI assistance was used to write the initial application and documentation. Review the source, test the app, and describe any personal changes honestly in the submission.
