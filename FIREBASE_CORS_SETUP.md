# Firebase Storage CORS Configuration

## Problem

When exporting videos, you're seeing CORS errors because Firebase Storage doesn't allow cross-origin requests by default.

## Solution

Configure CORS for your Firebase Storage bucket.

### Method 1: Using Google Cloud Console (Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project: **cityraid**
3. Go to **Cloud Storage** > **Browser**
4. Find your bucket: `cityraid.firebasestorage.app`
5. Click the **three dots menu** on the bucket
6. Select **Edit bucket permissions**
7. Under **CORS configuration**, add:

```json
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "PUT", "POST", "DELETE"],
    "responseHeader": ["Content-Type", "Access-Control-Allow-Origin"],
    "maxAgeSeconds": 3600
  }
]
```

### Method 2: Using gsutil Command Line

1. Install [Google Cloud SDK](https://cloud.google.com/sdk/docs/install)

2. Create a file `cors.json`:

```json
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "PUT", "POST", "DELETE"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
```

3. Run this command:

```bash
gsutil cors set cors.json gs://cityraid.firebasestorage.app
```

### Method 3: Using Firebase CLI

```bash
firebase deploy --only storage
```

Make sure you have a `firebase.json` with:

```json
{
  "storage": {
    "rules": "storage.rules"
  }
}
```

## For Development Only (More Permissive)

If you want to allow all origins during development:

```json
[
  {
    "origin": ["http://localhost:3000", "http://localhost:5173"],
    "method": ["GET", "HEAD"],
    "maxAgeSeconds": 3600
  }
]
```

## Verify CORS is Working

After applying CORS configuration:

1. Wait 1-2 minutes for changes to propagate
2. Try exporting your video again
3. Check browser console - CORS errors should be gone

## Important Notes

- CORS configuration is separate from Firebase Storage Rules
- Using `"origin": ["*"]` allows all domains (fine for prototyping, but restrict in production)
- Changes may take a few minutes to take effect
- You only need to do this once per Firebase Storage bucket
