"""Packs the finished APK into an XAPK (a zip with the APK, an icon and a manifest)."""
import json, os, sys, zipfile
apk, icon, out = sys.argv[1:4]
m = {"xapk_version": 2, "package_name": "com.newtabinc.app", "name": "New Tab Inc", "version_code": "1", "version_name": "1.0.0",
     "min_sdk_version": "26", "target_sdk_version": "35", "total_size": os.path.getsize(apk), "icon": "icon.png",
     "permissions": ["android.permission." + p for p in ("INTERNET", "ACCESS_NETWORK_STATE", "CAMERA", "RECORD_AUDIO", "MODIFY_AUDIO_SETTINGS")],
     "split_apks": [{"file": "com.newtabinc.app.apk", "id": "base"}], "split_configs": [], "expansions": []}
with zipfile.ZipFile(out, "w", zipfile.ZIP_STORED) as z:
    z.writestr("manifest.json", json.dumps(m)); z.write(icon, "icon.png"); z.write(apk, "com.newtabinc.app.apk")
