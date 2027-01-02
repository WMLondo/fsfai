import SwiftUI

struct HomeView: View {
    @State private var viewModel = HomeViewModel(store: HomeStore())

    var body: some View {
        List(viewModel.rows) { row in
            VStack(alignment: .leading) {
                Text(row.title)
                Text(row.date)
                    .font(.subheadline)
                    .foregroundStyle(AppColors.secondaryText)
            }
        }
        .navigationTitle("Home")
    }
}

#Preview {
    NavigationStack {
        HomeView()
    }
}
