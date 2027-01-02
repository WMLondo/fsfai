import Foundation

struct HomeItem: Identifiable {
    let id: UUID
    let title: String
    let createdAt: Date

    init(id: UUID = UUID(), title: String, createdAt: Date) {
        self.id = id
        self.title = title
        self.createdAt = createdAt
    }
}

/// Data of the Home screen. Replace the sample item with your own source.
struct HomeStore {
    let items: [HomeItem]

    init(items: [HomeItem] = [HomeItem(title: "Welcome", createdAt: .now)]) {
        self.items = items
    }
}
