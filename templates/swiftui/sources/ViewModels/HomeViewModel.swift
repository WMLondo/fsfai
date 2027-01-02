import Foundation
import Observation

@Observable
final class HomeViewModel {
    struct Row: Identifiable {
        let id: UUID
        let title: String
        let date: String
    }

    private let store: HomeStore

    init(store: HomeStore) {
        self.store = store
    }

    var rows: [Row] {
        store.items.map { item in
            Row(
                id: item.id,
                title: item.title,
                date: item.createdAt.formatted(date: .abbreviated, time: .omitted)
            )
        }
    }
}
