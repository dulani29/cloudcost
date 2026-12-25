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
| Item | Screenshot / date |
|---|---|
| Green CI run and Render deploy | 2026-12-25, commit 7d026bd |
| Green backup run | 2026-12-25 |
| Test restore | Not tested yet |
| Test alert email | 2026-12-25, UptimeRobot test notification |

## Screenshots

### Deployments
![Deployments](evidence/1-deployments.png)

### Workflow runs
![Workflow runs](evidence/2-workflow-runs.png)

### Backup run
![Backup run](evidence/3-backup.png)

### Uptime monitor
![Uptime monitor](evidence/4-monitor.png)

### Alert email
![Alert email](evidence/5-alert-email.png)
