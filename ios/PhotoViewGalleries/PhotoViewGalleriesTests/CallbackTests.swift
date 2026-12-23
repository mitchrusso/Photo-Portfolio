import XCTest
@testable import PhotoViewGalleries

final class CallbackTests: XCTestCase {
    func testProductionBaseURLIsHTTPS() {
        XCTAssertEqual(APIClient.configuredBaseURL.scheme, "https")
        XCTAssertEqual(APIClient.configuredBaseURL.host, "photoview.io")
    }

    func testGalleryModelsDecodeAbsoluteMediaAndShareURLs() throws {
        let payload = #"{"galleries":[{"allowDownloads":true,"coverUrl":"https://photoview.io/api/media/g/a","description":"A gallery","id":"travel","imageCount":1,"name":"Travel","photos":[{"caption":null,"displayUrl":"https://photoview.io/api/media/g/p","fileName":"photo.jpg","height":800,"id":"p","kind":"image","thumbnailUrl":"https://photoview.io/api/media/g/p?variant=thumbnail","title":"Photo","width":1200}],"privacy":"Public","shareUrl":"https://photoview.io/s/token"}],"generatedAt":"2026-12-20T00:00:00.000Z","portfolioGroups":[{"id":"trips","name":"Trips","portfolioIds":["travel"]}],"workspace":{"name":"Studio","slug":"studio"}}"#
        let response = try JSONDecoder().decode(MobileGalleryResponse.self, from: Data(payload.utf8))
        XCTAssertEqual(response.galleries.first?.shareUrl.host, "photoview.io")
        XCTAssertEqual(response.galleries.first?.photos.first?.kind, .image)
        XCTAssertEqual(response.displayPortfolioGroups.first?.name, "Trips")
        XCTAssertEqual(response.portfolios(in: response.displayPortfolioGroups[0]).first?.name, "Travel")
    }

    func testLegacyGalleryPayloadStillBuildsOneNonOverlappingCollection() throws {
        let payload = #"{"galleries":[],"generatedAt":"2026-12-20T00:00:00.000Z","workspace":{"name":"Studio","slug":"studio"}}"#
        let response = try JSONDecoder().decode(MobileGalleryResponse.self, from: Data(payload.utf8))
        XCTAssertEqual(response.displayPortfolioGroups, [MobilePortfolioGroup(id: "legacy", name: "Studio", portfolioIds: [])])
    }
}
