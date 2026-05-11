# Pinata IPFS Setup Guide

## Step 1: Create a Pinata Account

1. Go to **[https://pinata.cloud](https://pinata.cloud)**
2. Click **"Sign Up"** in the top right
3. Create a free account (no credit card required)
4. Verify your email address

## Step 2: Get Your API Credentials

### Option A: JWT Token (Recommended - Easier)

1. After logging in, click on your profile icon (top right)
2. Select **"API Keys"** from the dropdown menu
3. Click **"New Key"** button
4. Configure the key:
   - **Key Name**: `Land Registry App` (or any name you prefer)
   - **Permissions**: Check **"pinFileToIPFS"** (this is the main one you need)
   - Optional: Also check "pinJSONToIPFS" if you plan to store JSON data
5. Click **"Generate Key"**
6. **IMPORTANT**: Copy the **JWT token** immediately - it will only be shown once!
   - It will look like: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (very long string)

### Option B: API Key + Secret (Alternative)

If you prefer the older method:
1. In the API Keys page, you'll see your **API Key** and **API Secret**
2. Copy both values

## Step 3: Update Your `.env` File

### If using JWT (Recommended):

Open your `.env` file and add:
```
PINATA_JWT=paste_your_jwt_token_here
IPFS_GATEWAY_URL=https://gateway.pinata.cloud
PORT=3001
```

### If using API Key + Secret:

Open your `.env` file and add:
```
PINATA_API_KEY=your_api_key_here
PINATA_SECRET_API_KEY=your_secret_api_key_here
IPFS_GATEWAY_URL=https://gateway.pinata.cloud
PORT=3001
```

**IMPORTANT**: Do NOT use quotes around the values!

## Step 4: Restart Your Backend Server

1. Stop the current backend server (Ctrl+C in the terminal)
2. Run `npm start` again
3. You should see: `Server running on port 3001` and `IPFS gateway: https://gateway.pinata.cloud`

## Step 5: Test the Connection

Open a new terminal and run:
```bash
curl http://localhost:3001/api/ipfs/pinata-test
```

You should see:
```json
{
  "success": true,
  "status": {
    "status": 200,
    "authenticated": true,
    "message": "Congratulations! You are communicating with the Pinata API!"
  }
}
```

## Step 6: Test File Upload

```bash
curl "http://localhost:3001/api/ipfs/pinata-add-test?add=true"
```

If successful, you'll get a response with a CID (Content Identifier).

## Troubleshooting

### "PINATA_JWT or (PINATA_API_KEY and PINATA_SECRET_API_KEY) must be set"
- Your `.env` file is missing or not loaded
- Make sure the `.env` file is in the root directory (same level as `server.js`)
- Restart the backend server after creating/updating `.env`

### "401 Unauthorized" or Authentication Failed
- Your JWT or API keys are incorrect
- Make sure you copied the entire JWT token (it's very long)
- Make sure there are no quotes or extra spaces in the `.env` file
- Try generating a new API key from Pinata dashboard

### Files Upload but Can't Be Viewed
- The gateway URLs have been updated to use `https://ipfs.io/ipfs/` in the frontend
- This should work automatically after the backend is configured

## Pinata Free Tier Limits

- **1 GB** of storage
- **100 GB** bandwidth per month
- Unlimited pins (files)
- Perfect for development and small projects!

## What Changed from Infura

✅ **Backend (`services/ipfsService.js`)**: Now uses Pinata API
✅ **Server endpoints**: Changed from `/api/ipfs/infura-*` to `/api/ipfs/pinata-*`
✅ **Environment variables**: Changed from `INFURA_*` to `PINATA_*`
✅ **Gateway**: Using `https://gateway.pinata.cloud` (but frontend uses `https://ipfs.io` for viewing)

## Client-Side Note

The client-side `ipfs.js` file is **NOT used** for uploads anymore. All IPFS operations go through your backend server, which now uses Pinata. You can ignore or remove the `client/src/ipfs.js` file if you want.
