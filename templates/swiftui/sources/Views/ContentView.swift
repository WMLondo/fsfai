import SwiftUI

/// Navigation of the app.
struct ContentView: View {
    var body: some View {
        NavigationStack {
            HomeView()
        }
        .tint(AppColors.accent)
    }
}

#Preview {
    ContentView()
}
