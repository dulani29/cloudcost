# Operations

**Live app:** https://cloudcost-t2qy.onrender.com

## Automatic deploy
Push to `main` -> GitHub Actions (`ci.yml`) tests and smoke-tests -> Render deploys only after checks pass (`render.yaml`).
Rollback: see DEPLOYMENT.md.

## Backups
`backup.yml` runs daily (01:30 Sri Lanka time; GitHub may start it late). It dumps MongoDB, encrypts it, and keeps it 30 days as a workflow artifact.

Secrets (GitHub > Settings > Secrets and variables > Actions):
- `BACKUP_MONGODB_URI`: connection string of a read-only Atlas user, ending in `/cloudcost?authSource=admin`
- `BACKUP_PASSPHRASE`: long random password. Keep a copy outside GitHub; without it backups cannot be opened.

GitHub runners have no fixed IP, so Atlas Network Access must allow `0.0.0.0/0`. Use strong database passwords.

### Restore (test into a separate database first)
    gpg -o backup.archive.gz -d backup.archive.gz.gpg
    mongorestore --uri="<cluster URI without database name>" --archive=backup.archive.gz --gzip --nsFrom="cloudcost.*" --nsTo="cloudcost_restore.*"

## Uptime alert
UptimeRobot HTTP(s) monitor on `https://cloudcost-t2qy.onrender.com/api/health`, email alerts on.
This checks that the server responds, not the database.

## Evidence

| # | Requirement | Result | Proof |
|:-:|---|---|:-:|
| 1 | Automatic deploy | ✅ Deployed from `main` (commit `7d026bd`) | [View](#1-deployments) |
| 2 | CI checks | ✅ Passed | [View](#2-workflow-runs) |
| 3 | Scheduled backup | ✅ Manual test run passed, 1 artifact | [View](#3-backup-run) |
| 4 | Uptime monitor | ✅ Active, checked every 5 minutes | [View](#4-uptime-monitor) |
| 5 | Alert email | ✅ Test notification received | [View](#5-alert-email) |
| 6 | Test restore | ⏳ Not tested yet | – |

_Recorded on 2026-12-25._

### 1. Deployments

<p align="center">
  <img src="evidence/1-deployments.png" alt="Deployments" width="800">
</p>

### 2. Workflow runs

<p align="center">
  <img src="evidence/2-workflow-runs.png" alt="Workflow runs" width="800">
</p>

### 3. Backup run

<p align="center">
  <img src="evidence/3-backup.png" alt="Backup run" width="500">
</p>

### 4. Uptime monitor

<p align="center">
  <img src="evidence/4-monitor.png" alt="Uptime monitor" width="500">
</p>

### 5. Alert email

<p align="center">
  <img src="evidence/5-alert-email.png" alt="Alert email" width="420">
</p>
