import XCTest
@testable import PhotoViewGalleries

final class PKCETests: XCTestCase {
    func testRFC7636ChallengeVector() {
        let verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
        XCTAssertEqual(PKCE.challenge(for: verifier), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
    }

    func testGeneratedValuesAreURLSafeAndLongEnough() {
        let value = PKCE.randomValue(byteCount: 48)
        XCTAssertGreaterThanOrEqual(value.count, 43)
        XCTAssertNil(value.range(of: "[^A-Za-z0-9_-]", options: .regularExpression))
    }
}
