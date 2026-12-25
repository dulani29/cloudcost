# Operations

## Automatic deploy
Push to `main` -> GitHub Actions (`ci.yml`) tests and smoke-tests -> Render deploys only after checks pass (`render.yaml`).
Rollback: see DEPLOYMENT.md.

## Backups
`backup.yml` runs daily (01:30 Sri Lanka time; GitHub may start it late). It dumps MongoDB, encrypts it, and keeps it 30 days as a workflow artifact.

Secrets (GitHub > Settings > Secrets and variables > Actions):
- `BACKUP_MONGODB_URI`: connection string of a read-only Atlas user, ending in `/cloudcost`
- `BACKUP_PASSPHRASE`: long random password. Keep a copy outside GitHub; without it backups cannot be opened.

GitHub runners have no fixed IP, so Atlas Network Access must allow `0.0.0.0/0`. Use strong database passwords.

### Restore (test into a separate database first)
    gpg -o backup.archive.gz -d backup.archive.gz.gpg
    mongorestore --uri="<cluster URI without database name>" --archive=backup.archive.gz --gzip --nsFrom="cloudcost.*" --nsTo="cloudcost_restore.*"

## Uptime alert
UptimeRobot HTTP(s) monitor on `https://YOUR-APP.onrender.com/api/health`, email alerts on.
This checks that the server responds, not the database.

## Evidence
| Item | Screenshot / date |
|---|---|
| Green CI run and Render deploy | |
| Green backup run | |
| Test restore | |
| Test alert email | |
