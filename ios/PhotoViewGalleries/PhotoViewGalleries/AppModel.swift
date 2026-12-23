import Foundation

@MainActor
final class AppModel: ObservableObject {
    @Published private(set) var phase: AppPhase = .checking
    @Published private(set) var user: PhotoViewUser?
    @Published private(set) var galleries: [MobileGallery] = []
    @Published private(set) var portfolioGroups: [MobilePortfolioGroup] = []
    @Published private(set) var isRefreshing = false
    @Published private(set) var showingCachedData = false
    @Published var errorMessage: String?

    private let api: APIClient
    private let cache: GalleryCache
    private let keychain: KeychainStore
    private let accessTokenKey = "mobile-access-token"
    private let verifierKey = "pending-pkce-verifier"
    private let stateKey = "pending-auth-state"

    init(api: APIClient = APIClient(), cache: GalleryCache = GalleryCache(), keychain: KeychainStore = .shared) {
        self.api = api
        self.cache = cache
        self.keychain = keychain
    }

    func bootstrap() async {
        guard phase == .checking else { return }
        guard let token = keychain.string(for: accessTokenKey) else {
            phase = .signedOut
            return
        }
        if let cached = cache.load() {
            applyGalleryResponse(cached)
            showingCachedData = true
        }
        do {
            user = try await api.session(token: token).user
            phase = .signedIn
            await refreshGalleries()
        } catch {
            clearLocalSession()
            phase = .signedOut
            errorMessage = error.localizedDescription
        }
    }

    func requestLogin(email: String) async {
        let normalized = email.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard normalized.contains("@") else {
            errorMessage = "Enter the email address used for your PhotoView account."
            return
        }
        let verifier = PKCE.randomValue(byteCount: 48)
        let state = PKCE.randomValue()
        do {
            try keychain.set(verifier, for: verifierKey)
            try keychain.set(state, for: stateKey)
            try await api.requestLogin(email: normalized, challenge: PKCE.challenge(for: verifier), state: state)
            phase = .waitingForEmail(normalized)
            errorMessage = nil
        } catch {
            keychain.remove(verifierKey)
            keychain.remove(stateKey)
            errorMessage = error.localizedDescription
        }
    }

    func handleAuthorizationCallback(_ url: URL) async {
        guard url.scheme == "photoviewgalleries", url.host == "auth",
              let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
              let code = components.queryItems?.first(where: { $0.name == "code" })?.value,
              let callbackState = components.queryItems?.first(where: { $0.name == "state" })?.value,
              let expectedState = keychain.string(for: stateKey),
              let verifier = keychain.string(for: verifierKey),
              callbackState == expectedState else {
            errorMessage = AppError.invalidCallback.localizedDescription
            return
        }
        do {
            let response = try await api.exchange(code: code, verifier: verifier)
            try keychain.set(response.accessToken, for: accessTokenKey)
            keychain.remove(verifierKey)
            keychain.remove(stateKey)
            user = response.user
            phase = .signedIn
            errorMessage = nil
            await refreshGalleries()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func refreshGalleries() async {
        guard let token = keychain.string(for: accessTokenKey), !isRefreshing else { return }
        isRefreshing = true
        defer { isRefreshing = false }
        do {
            let response = try await api.galleries(token: token)
            applyGalleryResponse(response)
            showingCachedData = false
            cache.save(response)
            errorMessage = nil
        } catch AppError.sessionExpired {
            clearLocalSession()
            phase = .signedOut
            errorMessage = AppError.sessionExpired.localizedDescription
        } catch {
            showingCachedData = !galleries.isEmpty
            errorMessage = galleries.isEmpty ? error.localizedDescription : nil
        }
    }

    func startDemo() async {
        guard !isRefreshing else { return }
        galleries = []
        portfolioGroups = []
        user = nil
        showingCachedData = false
        errorMessage = nil
        phase = .demo
        await refreshDemoGalleries()
    }

    func refreshVisibleGalleries() async {
        if phase == .demo {
            await refreshDemoGalleries()
        } else {
            await refreshGalleries()
        }
    }

    func exitDemo() {
        galleries = []
        portfolioGroups = []
        showingCachedData = false
        errorMessage = nil
        phase = .signedOut
    }

    func requestAnotherLink() {
        keychain.remove(verifierKey)
        keychain.remove(stateKey)
        phase = .signedOut
        errorMessage = nil
    }

    func signOut() async {
        if let token = keychain.string(for: accessTokenKey) { await api.revoke(token: token) }
        clearLocalSession()
        phase = .signedOut
    }

    private func refreshDemoGalleries() async {
        guard !isRefreshing else { return }
        isRefreshing = true
        defer { isRefreshing = false }
        do {
            let response = try await api.demoGalleries()
            applyGalleryResponse(response)
            errorMessage = nil
        } catch {
            galleries = []
            portfolioGroups = []
            phase = .signedOut
            errorMessage = error.localizedDescription
        }
    }

    private func clearLocalSession() {
        keychain.remove(accessTokenKey)
        keychain.remove(verifierKey)
        keychain.remove(stateKey)
        cache.clear()
        galleries = []
        portfolioGroups = []
        user = nil
        showingCachedData = false
    }

    func portfolios(in group: MobilePortfolioGroup) -> [MobileGallery] {
        let portfolioByID = Dictionary(uniqueKeysWithValues: galleries.map { ($0.id, $0) })
        return group.portfolioIds.compactMap { portfolioByID[$0] }
    }

    private func applyGalleryResponse(_ response: MobileGalleryResponse) {
        galleries = response.galleries
        portfolioGroups = response.displayPortfolioGroups
    }
}
