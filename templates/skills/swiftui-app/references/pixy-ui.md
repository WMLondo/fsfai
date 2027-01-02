# PixyUI

The native components of pixy-ui for apps written in SwiftUI, from iOS 18. It needs Xcode 26 or later.

## Install

Only when the user asks for it:

- With its CLI, in the folder of the `.xcodeproj` (`{{swiftAppPath}}`): `npx pixy-ui init`. It is a private library and needs an
  account. If that version of the CLI does not support SwiftUI or this project, tell the user and add it by hand.
- By hand, in Xcode: File › Add Package Dependencies… › Add Local…, and choose the PixyUI folder.

`PixyUIPhone/` is a second package, with the phone field. It is apart because it needs PhoneNumberKit, and Xcode downloads
the dependencies of a package also for the apps that do not use them. Add it in the same way, only if the app has phone
numbers.

## Use

```swift
import PixyUI
import SwiftUI

struct ContentView: View {
  var body: some View {
    Button("Save changes") {}
      .buttonStyle(.pixy(.primary))
  }
}
```

Without `.pixyTheme`, every component uses the themes `light` and `dark`, as the system says. To set another one:

```swift
ContentView()
  .pixyTheme(.ocean)
```

## Rules

- Once it is installed, use its components before writing your own. Its docs site has a page for each component, and a
  guide in "SwiftUI".
- Do not edit the PixyUI folder inside the app: `pixy-ui install` replaces it.
- The colors are in `PixyTokens.swift`, which is generated. Do not change it by hand.
