#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_ZIP="${1:-/Users/mac/Downloads/nafq-hostinger-upload.zip}"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

mkdir -p "$STAGE/api" "$STAGE/database" "$STAGE/data" "$STAGE/uploads/techpacks" "$STAGE/uploads/media"

cp "$ROOT/.htaccess" "$ROOT/index.html" "$ROOT/robots.txt" "$ROOT/sitemap.xml" "$STAGE/"
cp "$ROOT/api/index.php" "$STAGE/api/index.php"
cp "$ROOT/api/db.config.example.php" "$STAGE/api/db.config.example.php"
if [ -f "$ROOT/api/db.config.php" ]; then
  cp "$ROOT/api/db.config.php" "$STAGE/api/db.config.php"
fi
cp "$ROOT/database/schema.sql" "$STAGE/database/schema.sql"

cp -R "$ROOT/customer" "$ROOT/nafqadmin" "$ROOT/models" "$ROOT/views" "$ROOT/controllers" "$ROOT/assets" "$STAGE/"

cat > "$STAGE/data/.htaccess" <<'EOF'
<IfModule mod_authz_core.c>
  Require all denied
</IfModule>
<IfModule !mod_authz_core.c>
  Deny from all
</IfModule>
EOF
cp "$STAGE/data/.htaccess" "$STAGE/uploads/.htaccess"
cp "$STAGE/data/.htaccess" "$STAGE/database/.htaccess"

find "$STAGE" -name ".DS_Store" -delete
find "$STAGE" -type d -exec chmod 755 {} +
find "$STAGE" -type f -exec chmod 644 {} +
rm -f "$OUT_ZIP"
(cd "$STAGE" && zip -rq "$OUT_ZIP" .)

echo "Built Hostinger PHP + MySQL upload package: $OUT_ZIP ($(du -sh "$OUT_ZIP" | awk '{print $1}'))"
