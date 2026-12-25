# Android app download

The homepage links to `/download-app`, which defaults to the direct APK artifact for build `c9813380-7798-44b9-a171-b7d3c1a13735` (app version 1.0.2, Android version code 6). Set `MOBILE_ANDROID_DOWNLOAD_URL` in the website's hosting environment to override it with the HTTPS install page or direct APK URL for a newer Android build. EAS internal-build artifacts expire after the retention period shown on the build; publish the APK to a durable release or storage host for a permanent download.

The separate Expo project has an internal Android APK profile named `production` in `eas.json`. From the mobile project directory, run `npx eas-cli build --platform android --profile production`. After the build finishes, use the install or artifact link shown by EAS. Set that link in Vercel under the website project's Settings → Environment Variables for Production, then redeploy the website.

When releasing a new APK, update the URL and redeploy. An invalid override shows an unavailable message. An iOS install link is not configured by this feature.
