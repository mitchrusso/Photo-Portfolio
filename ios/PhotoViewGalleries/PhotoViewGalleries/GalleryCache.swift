import Foundation

struct GalleryCache {
    private let fileURL: URL

    init(fileManager: FileManager = .default) {
        let directory = fileManager.urls(for: .cachesDirectory, in: .userDomainMask).first!
        fileURL = directory.appendingPathComponent("photoview-galleries.json")
    }

    func load() -> MobileGalleryResponse? {
        guard let data = try? Data(contentsOf: fileURL) else { return nil }
        return try? JSONDecoder().decode(MobileGalleryResponse.self, from: data)
    }

    func save(_ response: MobileGalleryResponse) {
        guard let data = try? JSONEncoder().encode(response) else { return }
        try? data.write(to: fileURL, options: [.atomic, .completeFileProtection])
    }

    func clear() {
        try? FileManager.default.removeItem(at: fileURL)
    }
}
