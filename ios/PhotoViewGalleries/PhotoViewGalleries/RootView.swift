import SwiftUI

struct RootView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        Group {
            switch model.phase {
            case .checking:
                ProgressView("Opening PhotoView…")
            case .demo:
                GalleryListView(demoMode: true)
            case .signedOut:
                SignInView()
            case .waitingForEmail(let email):
                WaitingForEmailView(email: email)
            case .signedIn:
                GalleryListView(demoMode: false)
            }
        }
        .alert("PhotoView Galleries", isPresented: Binding(
            get: { model.errorMessage != nil },
            set: { if !$0 { model.errorMessage = nil } }
        )) {
            Button("OK", role: .cancel) { model.errorMessage = nil }
        } message: {
            Text(model.errorMessage ?? "")
        }
    }
}
