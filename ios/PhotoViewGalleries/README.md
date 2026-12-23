# PhotoView Galleries for iOS

PhotoView Galleries is a native, read-only sharing companion for existing PhotoView subscribers. It intentionally does not create subscriptions, change gallery settings, or require gallery recipients to install an app.

## Included in the first release

- Passwordless device authorization through a scanner-safe PhotoView email link
- Revocable 30-day app sessions stored in the iOS Keychain
- Share-eligible PhotoView galleries: Public, Private link, and Password
- Native cover grid, swipe viewer, pinch zoom, video playback, Share Sheet, and QR codes
- Cached gallery list with an honest offline indicator
- Web fallback for every recipient through PhotoView's existing opaque `/s/` share links
- Account management link and server-side sign-out

## Local build

Open `PhotoViewGalleries.xcodeproj` in Xcode 27 or run:

```sh
xcodebuild -project PhotoViewGalleries.xcodeproj -scheme PhotoViewGalleries -sdk iphonesimulator -configuration Debug CODE_SIGNING_ALLOWED=NO build
```

The default API base URL is `https://photoview.io`. Override the `PHOTOVIEW_API_BASE_URL` value in the target Info.plist for an isolated development server.

## Release gates outside the repository

- Register `io.photoview.galleries` in Mitch's Apple Developer account.
- Assign the correct development team and signing profiles.
- Approve the included 1024×1024 PhotoView app icon and supply App Store screenshots.
- Migrate the backend tables and deploy the mobile API before device login testing.
- Test the full email → Safari confirmation → app callback flow on a real iPhone.
- Complete App Privacy answers, support URL, review notes, and a review account or approved demo mode in App Store Connect.
