import Foundation

struct PhotoViewUser: Codable, Equatable {
    let email: String
    let name: String
    let workspaceName: String
    let workspaceSlug: String
}

struct MobileSessionResponse: Codable {
    let user: PhotoViewUser
}

struct MobileExchangeResponse: Codable {
    let accessToken: String
    let expiresAt: String
    let user: PhotoViewUser
}

struct MobileGalleryResponse: Codable {
    let galleries: [MobileGallery]
    let generatedAt: String
    let portfolioGroups: [MobilePortfolioGroup]?
    let workspace: MobileWorkspace

    var displayPortfolioGroups: [MobilePortfolioGroup] {
        guard let portfolioGroups, !portfolioGroups.isEmpty else {
            return [MobilePortfolioGroup(
                id: "legacy",
                name: workspace.name,
                portfolioIds: galleries.map(\.id)
            )]
        }
        return portfolioGroups
    }

    func portfolios(in group: MobilePortfolioGroup) -> [MobileGallery] {
        let portfolioByID = Dictionary(uniqueKeysWithValues: galleries.map { ($0.id, $0) })
        return group.portfolioIds.compactMap { portfolioByID[$0] }
    }
}

struct MobilePortfolioGroup: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let portfolioIds: [String]
}

struct MobileWorkspace: Codable {
    let name: String
    let slug: String
}

struct MobileGallery: Codable, Identifiable, Hashable {
    let allowDownloads: Bool
    let coverUrl: URL?
    let description: String
    let id: String
    let imageCount: Int
    let name: String
    let photos: [MobilePhoto]
    let privacy: String
    let shareUrl: URL
}

struct MobilePhoto: Codable, Identifiable, Hashable {
    enum Kind: String, Codable {
        case image
        case video
    }

    let caption: String?
    let displayUrl: URL?
    let fileName: String
    let height: Int?
    let id: String
    let kind: Kind
    let thumbnailUrl: URL?
    let title: String
    let width: Int?
}

struct APIMessage: Codable {
    let message: String?
    let sent: Bool?
}

struct APIErrorPayload: Codable {
    let error: String
}

enum AppPhase: Equatable {
    case checking
    case demo
    case signedOut
    case waitingForEmail(String)
    case signedIn
}

enum AppError: LocalizedError {
    case invalidCallback
    case invalidResponse
    case message(String)
    case sessionExpired

    var errorDescription: String? {
        switch self {
        case .invalidCallback:
            return "That secure app link is invalid. Request a new link and try again."
        case .invalidResponse:
            return "PhotoView returned an unexpected response. Please try again."
        case .message(let message):
            return message
        case .sessionExpired:
            return "Your secure session has expired. Request a new login link."
        }
    }
}
