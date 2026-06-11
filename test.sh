#!/usr/bin/env bash

# 1. Define configuration variables
URL="http://localhost:4000/webhook"
SECRET="your_generated_webhook_secret_here"

# 2. Define the JSON payload (Minified, no extra newlines or spaces)
PAYLOAD='{"action":"published","space_id":212319,"story_id":4569871,"text":"Story [Home] (4569871) has been published","cv":1710405623}'

echo "=== Generating HMAC SHA-1 S7ignature ==="
# 3. Calculate signature using OpenSSL
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha1 -hmac "$SECRET" | sed 's/^.* //')

echo "Signature: $SIGNATURE"
echo ""
echo "=== Sending Live cURL Request ==="

# 4. Execute the cURL request to your local server
curl -i -X POST "$URL" \
  -H "Content-Type: application/json" \
  -H "webhook-signature: $SIGNATURE" \
  -d "$PAYLOAD"

echo ""
echo "=== Test Completed ==="
