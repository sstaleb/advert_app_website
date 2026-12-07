ADVERT WEBSITE v2 - how to upload (GitHub Pages)
================================================
Repository: advert-legal   (the same one as before)

1. Unzip this file.
2. In GitHub open advert-legal > Add file > Upload files.
3. Drag EVERYTHING from the unzipped folder (the files AND the folders css, js, assets, downloads).
   Replace the old files when GitHub asks. (The old js/ and css/ files are replaced by the new ones.)
4. Commit changes. After 1-2 minutes the site is live at https://zairo-mc.github.io/advert-legal/
   Tip: press Ctrl+F5 once so the browser loads the new version.

Run these in Supabase > SQL Editor (each only once):
  a) advert_update_v6_web.sql   - lets visitors READ the ads
  b) advert_update_v7_feed.sql  - the personalised "For You" feed

Supabase > Authentication > URL Configuration:
  Site URL ........ https://zairo-mc.github.io/advert-legal/
  Redirect URLs ... https://zairo-mc.github.io/advert-legal/**

Direct APK button: put the APK in the folder "downloads" and name it advert.apk
Uptodown button: paste the link in js/app-config.js (UPTODOWN_URL)
