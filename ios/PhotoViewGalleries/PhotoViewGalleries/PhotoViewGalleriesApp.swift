import SwiftUI

@main
struct PhotoViewGalleriesApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
                .tint(Color("PhotoViewGold"))
                .task { await model.bootstrap() }
                .onOpenURL { url in
                    Task { await model.handleAuthorizationCallback(url) }
                }
        }
    }
}
