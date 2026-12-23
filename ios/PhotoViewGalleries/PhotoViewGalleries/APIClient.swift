import Foundation

struct APIClient {
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()
    let baseURL: URL

    init(baseURL: URL = APIClient.configuredBaseURL) {
        self.baseURL = baseURL
    }

    static var configuredBaseURL: URL {
        if let value = Bundle.main.object(forInfoDictionaryKey: "PHOTOVIEW_API_BASE_URL") as? String,
           let url = URL(string: value) {
            return url
        }
        return URL(string: "https://photoview.io")!
    }

    func requestLogin(email: String, challenge: String, state: String) async throws {
        struct Body: Encodable { let codeChallenge: String; let email: String; let state: String }
        let request = try makeRequest(path: "/api/mobile/auth/request", method: "POST", body: Body(codeChallenge: challenge, email: email, state: state))
        let _: APIMessage = try await perform(request)
    }

    func exchange(code: String, verifier: String) async throws -> MobileExchangeResponse {
        struct Body: Encodable { let code: String; let verifier: String }
        let request = try makeRequest(path: "/api/mobile/auth/exchange", method: "POST", body: Body(code: code, verifier: verifier))
        return try await perform(request)
    }

    func session(token: String) async throws -> MobileSessionResponse {
        let request = try makeRequest(path: "/api/mobile/auth/session", token: token)
        return try await perform(request)
    }

    func galleries(token: String) async throws -> MobileGalleryResponse {
        let request = try makeRequest(path: "/api/mobile/galleries", token: token)
        return try await perform(request)
    }

    func demoGalleries() async throws -> MobileGalleryResponse {
        let request = try makeRequest(path: "/api/mobile/demo")
        return try await perform(request)
    }

    func revoke(token: String) async {
        guard let request = try? makeRequest(path: "/api/mobile/auth/session", method: "DELETE", token: token) else { return }
        _ = try? await URLSession.shared.data(for: request)
    }

    private func makeRequest(path: String, method: String = "GET", token: String? = nil) throws -> URLRequest {
        guard let url = URL(string: path, relativeTo: baseURL) else { throw AppError.invalidResponse }
        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
        return request
    }

    private func makeRequest<Body: Encodable>(path: String, method: String, body: Body, token: String? = nil) throws -> URLRequest {
        var request = try makeRequest(path: path, method: method, token: token)
        request.httpBody = try encoder.encode(body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        return request
    }

    private func perform<Response: Decodable>(_ request: URLRequest) async throws -> Response {
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else { throw AppError.invalidResponse }
        if http.statusCode == 401 { throw AppError.sessionExpired }
        guard (200..<300).contains(http.statusCode) else {
            let payload = try? decoder.decode(APIErrorPayload.self, from: data)
            throw AppError.message(payload?.error ?? "PhotoView could not complete that request.")
        }
        do { return try decoder.decode(Response.self, from: data) }
        catch { throw AppError.invalidResponse }
    }
}
