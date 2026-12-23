import SwiftUI

@main
struct PhotoViewGalleriesApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
                .tint(Color("PhotoViewGold"))
                .task {
                    #if DEBUG
                    if ProcessInfo.processInfo.arguments.contains("-PhotoViewDemo") {
                        await model.startDemo()
                        return
                    }
                    #endif
                    await model.bootstrap()
                }
                .onOpenURL { url in
                    Task { await model.handleAuthorizationCallback(url) }
                }
        }
    }
}
