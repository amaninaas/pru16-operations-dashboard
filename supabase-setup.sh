#!/bin/bash
# ============================================================
# PRU16 Supabase User Setup Script
# Creates 5 default users in Supabase Auth
# 
# Usage: bash supabase-setup.sh
# ============================================================

SUPABASE_URL="https://apyxdipsbfzmueabknzs.supabase.co"
SERVICE_KEY="sb_secret_mFdaT-mV1QtyhyQbSurv5g_LYL-eEwl"

echo "=========================================="
echo "PRU16 - Creating users in Supabase Auth..."
echo "=========================================="

declare -a USERS=(
  "admin|admin@ph.gov.my|admin123|Super Administrator|super_admin"
  "leadership|leadership@ph.gov.my|lead123|Pengerusi PH|leadership"
  "owner|owner@ph.gov.my|owner123|Pengarah Operasi|project_owner"
  "operator|operator@ph.gov.my|operator123|Ketua Jentera|operator"
  "adminstaff|adminstaff@ph.gov.my|staff123|Pentadbir Sistem|administrator"
)

for user in "${USERS[@]}"; do
  IFS='|' read -r username email password name role <<< "$user"
  
  echo "Creating user: $username ($name)..."
  
  RESPONSE=$(curl -s -X POST "$SUPABASE_URL/auth/v1/admin/users" \
    -H "apikey: $SERVICE_KEY" \
    -H "Authorization: Bearer $SERVICE_KEY" \
    -H "Content-Type: application/json" \
    -d "{
      \"email\": \"$email\",
      \"password\": \"$password\",
      \"email_confirm\": true,
      \"user_metadata\": {
        \"username\": \"$username\",
        \"name\": \"$name\",
        \"role\": \"$role\"
      }
    }")
  
  # Extract user ID from response
  USER_ID=$(echo "$RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null)
  
  if [ -n "$USER_ID" ]; then
    echo "  ✅ Created: $username (ID: $USER_ID)"
    
    # Create profile in profiles table
    curl -s -X POST "$SUPABASE_URL/rest/v1/profiles" \
      -H "apikey: $SERVICE_KEY" \
      -H "Authorization: Bearer $SERVICE_KEY" \
      -H "Content-Type: application/json" \
      -H "Prefer: resolution=merge-duplicates" \
      -d "{
        \"id\": \"$USER_ID\",
        \"username\": \"$username\",
        \"name\": \"$name\",
        \"email\": \"$email\",
        \"role\": \"$role\",
        \"avatar\": \"$(echo $name | sed 's/\(.\)[^ ]*/\1/g' | sed 's/ //g' | tr 'a-z' 'A-Z' | cut -c1-2)\"
      }" > /dev/null
    echo "  ✅ Profile created"
  else
    echo "  ❌ Failed to create $username"
    echo "     Response: $RESPONSE"
  fi
  
  echo ""
done

echo "=========================================="
echo "✅ User setup complete!"
echo "=========================================="
echo ""
echo "Login credentials:"
echo "  admin      / admin123   (Super Administrator)"
echo "  leadership / lead123    (Kepimpinan)"
echo "  owner      / owner123   (Project Owner)"
echo "  operator   / op123      (Operator)"
echo "  adminstaff / staff123   (Pentadbir)"
echo ""
echo "Supabase URL: $SUPABASE_URL"
echo "=========================================="