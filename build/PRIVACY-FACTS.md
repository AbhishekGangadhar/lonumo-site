# Privacy facts, checked in the iOS source

Read-only inspection of `~/Projects/habitone-ios` on 5 December 2026 (HabitOne, HabitOneShared, HabitOneWidgets, Config, Info.plists, entitlements, PrivacyInfo, `HabitOne/Config/HabitOne.storekit`, `notes/pro.md`). Every sentence on `/privacy` rests on a line below.

## Where data lives
| Fact | Evidence |
|---|---|
| Habits and day marks are stored with SwiftData, on disk, CloudKit explicitly off | `HabitOneShared/Store/Models.swift:148-156`: `ModelConfiguration(schema:, url:, cloudKitDatabase: .none)`, schema `[Habit, DayMark]` |
| The store file sits in the App Group container shared with the widget extension | `HabitOneShared/Core/AppGroup.swift:5,15-23` (`group.com.abhishekgangadhar.habitone`, `HabitOne.store`); `Config/HabitOne.entitlements` and `Config/HabitOneWidgets.entitlements` (application-groups only) |
| Settings live in UserDefaults in the same App Group | `AppGroup.swift:23`; `HabitOne/App/AppModel.swift:28`; `HabitOne/Features/Pro/ProModule.swift:81` |
| No iCloud sync in 1.0 | `HabitOne/Features/Pro/SyncExportView.swift:4` ("no iCloud entitlement is requested"); Settings row "iCloud sync · Later" (`SettingsView.swift:244`); entitlements hold no iCloud key |
| No account | No sign-in code anywhere; About text, `SettingsView.swift:447` |

## Network, analytics, ads, third parties
Grep over all Swift files in HabitOne, HabitOneShared, HabitOneWidgets (count of files that match):

```
URLSession 0 · URLRequest 0 · NWConnection 0 · import Network 0 · WKWebView 0 · SFSafariViewController 0
Firebase 0 · PostHog 0 · Mixpanel 0 · Sentry 0 · Crashlytics 0 · Amplitude 0 · TelemetryDeck 0 · AppsFlyer 0 · MetricKit 0
GoogleMobileAds 0 · AdSupport 0 · ASIdentifierManager 0 · AppTrackingTransparency 0
CloudKit 0 · CKContainer 0 · NSUbiquitous 0 · import HealthKit 0 · FamilyControls 0 · CoreLocation 0 · import Contacts 0
Adjust 4 (all four are SwiftUI `.accessibilityAdjustableAction`, not the Adjust SDK)
```

- Imports in the whole app: SwiftUI, Foundation, UIKit, SwiftData, Observation, StoreKit, UserNotifications, WidgetKit, AppIntents, AVFoundation (chalk sounds), CoreHaptics, CoreGraphics, CoreText, QuartzCore. Apple frameworks only.
- No Swift packages: `project.pbxproj` has 0 `XCRemoteSwiftPackageReference`; no `Package.resolved`.
- `HabitOne/PrivacyInfo.xcprivacy` and `HabitOneWidgets/PrivacyInfo.xcprivacy`: `NSPrivacyTracking false`, no tracking domains, **no collected data types**; one required-reason API (UserDefaults, CA92.1 and 1C8F.1).
- Only URLs in the app: Apple's standard EULA and a placeholder privacy URL `https://habitone.app/privacy` (`HabitOne/Features/Paywall/PurchaseFlow.swift:101-103`), opened by the user; and `UIApplication.openSettingsURLString` (`SettingsView.swift:316`).

## Purchases
- StoreKit 2 only: `Product.products`, `Transaction.currentEntitlements`, `Transaction.updates`, `AppStore.sync()` for restore (`HabitOne/Purchases/Entitlements.swift:76,99,173,186`; `SettingsView.swift:183-205`), `AppStore.showManageSubscriptions` (`ManageSubscriptionView.swift:188`). Prices come from Apple (`Product.displayPrice`).
- So the only traffic is StoreKit talking to Apple when the plans are shown, a purchase or restore happens, or entitlements update. The developer receives no card details from StoreKit.

## Notifications
- `UNUserNotificationCenter` with `UNCalendarNotificationTrigger` only: daily reminder or morning check-in (`HabitOne/Notifications/NotificationScheduler.swift`), smart reminders (Pro, `Features/Pro/SmartReminders.swift:213-244`), trial reminder two days before the trial ends at 10:00 (`NotificationScheduler.swift:59-93`, `Purchases/ProPlan.swift:110-119`). No push entitlement, no remote notifications. Permission is asked with `requestAuthorization` (`NotificationScheduler.swift:43`).

## Sharing and export
- `ShareLink` for the Foothold share card (`Features/Foothold/ShareCardView.swift:85`) and for Pro export JSON, CSV, PDF (`Features/Pro/SyncExportView.swift:71`). Files are made on the device and handed to the share sheet; they go only where the user sends them.

## Things that looked unexpected (none affect the privacy claims)
- The paywall's privacy link points at `https://habitone.app/privacy`, a placeholder that does not match the site's placeholder domain. See build/OPEN-QUESTIONS.md.
- `AutoLogView.swift` mentions HealthKit and Screen Time, but only in comments and copy: neither framework is imported and the screen says "Later".

## Apple's own data (phrased carefully on the page)
Apple provides developers aggregate sales reports, and, for users who opted in to share analytics with developers, App Analytics and crash reports that do not identify the person. This is Apple's programme, not app code; the page says "may" and points to the iPhone setting.
