---
name: swiftui-app
description: Use ALWAYS when reading, writing or reviewing Swift or SwiftUI code ({{swiftAppPath}}): models, stores, view models, views, navigation or app configuration.
---

# SwiftUI app: structure and rules

App: `{{swiftAppPath}}`. Xcode project: `{{productName}}.xcodeproj`. Sources: `{{swiftAppPath}}/{{productName}}/`.

## Structure

- `Models/`: data stores and their record types (e.g. `HomeStore` and `HomeItem`), plus any value shared across the
  app, such as a reporting date.
- `ViewModels/`: one view model per screen, each initialized from its corresponding model store and exposing
  display-ready values to its view.
- `Views/`: one SwiftUI view per screen, plus `ContentView` for navigation.
- `App/`: app-level configuration (e.g. `AppColors`) and the `@main` entry point.

## Coding rules

- Never use force-unwrap (`!`) on any Optional. Always use `guard let` with a meaningful fallback or `??` instead.
- Every `Identifiable` type must use a stable, declared `id`. Never use a computed string as an `id`.
- Files, types, folders of sources, targets and the Xcode project are named in PascalCase, also known as CapitalizedCase
  (`HomeView.swift`, `HomeViewModel`, `{{productName}}`). Properties and functions are in camelCase.
- File and type names for the same feature must use identical casing throughout the project.
- Any text built from data must derive dates and labels from the data source. Never hardcode a month or value as a
  string literal.
- View models must be stored as `@State private var` in SwiftUI views, not as plain `let` properties.

## Project

- The Xcode project uses synchronized folders: a file created inside `{{productName}}/` is already part of the target. Do
  not change the project to add files.
- To change the project (targets, build settings, Swift packages), use Apple's CLI from `{{swiftAppPath}}`, and do not edit
  the files inside `{{productName}}.xcodeproj` by hand: `xcrun xcodeproj --help`. For a new target, add its build phases
  (`target phase add`) before its folder (`group include`): otherwise every file is excluded and it builds empty. If that
  CLI is missing (an older Xcode), ask the user to make the change in Xcode.
- Check that it compiles from the monorepo root: `{{packageManager}} run {{appName}}:build` (needs macOS with Xcode).
- It is not a JavaScript workspace: it has no `package.json`, `turbo run` skips it, and it cannot import `packages/*`.

## PixyUI

PixyUI is the component library planned for this app. It may not be installed yet: check if the project has the `PixyUI`
package. Before adding it or using its components, read `references/pixy-ui.md`. Do not install it unless the user asks.
