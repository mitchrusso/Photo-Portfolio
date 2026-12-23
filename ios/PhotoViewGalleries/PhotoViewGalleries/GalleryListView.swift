import SwiftUI

struct GalleryListView: View {
    @EnvironmentObject private var model: AppModel
    @Environment(\.openURL) private var openURL
    let demoMode: Bool

    private let columns = [GridItem(.adaptive(minimum: 160), spacing: 14)]

    var body: some View {
        NavigationStack {
            Group {
                if model.galleries.isEmpty && model.isRefreshing {
                    ProgressView("Loading galleries…")
                } else if model.galleries.isEmpty {
                    ContentUnavailableView(
                        demoMode ? "Demo galleries unavailable" : "No shareable galleries",
                        systemImage: "photo.on.rectangle.angled",
                        description: Text(demoMode
                            ? "Check your connection and pull to refresh."
                            : "Publish a gallery or set it to Private link or Password in PhotoView, then pull to refresh.")
                    )
                } else {
                    ScrollView {
                        LazyVGrid(columns: columns, spacing: 18) {
                            ForEach(model.galleries) { gallery in
                                NavigationLink(value: gallery) { GalleryCard(gallery: gallery) }
                                    .buttonStyle(.plain)
                            }
                        }
                        .padding()
                    }
                    .refreshable { await model.refreshVisibleGalleries() }
                }
            }
            .navigationTitle(demoMode ? "PhotoView Demo" : model.user?.workspaceName ?? "Galleries")
            .navigationDestination(for: MobileGallery.self) { GalleryDetailView(gallery: $0) }
            .safeAreaInset(edge: .bottom) {
                if demoMode {
                    Label("Demo galleries · Read only", systemImage: "eye")
                        .font(.footnote.weight(.medium))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 9)
                        .background(.ultraThinMaterial, in: Capsule())
                        .padding(.bottom, 8)
                } else if model.showingCachedData {
                    Label("Showing your last saved gallery list", systemImage: "wifi.slash")
                        .font(.footnote.weight(.medium))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 9)
                        .background(.ultraThinMaterial, in: Capsule())
                        .padding(.bottom, 8)
                }
            }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        if demoMode {
                            Button { model.exitDemo() } label: {
                                Label("Sign in to PhotoView", systemImage: "person.crop.circle.badge.checkmark")
                            }
                        } else {
                            Button {
                                if let url = URL(string: "https://photoview.io/account") { openURL(url) }
                            } label: {
                                Label("Manage PhotoView account", systemImage: "person.crop.circle")
                            }
                        }
                        Button { Task { await model.refreshVisibleGalleries() } } label: {
                            Label("Refresh", systemImage: "arrow.clockwise")
                        }
                        Button {
                            if let url = URL(string: "https://photoview.io/privacy") { openURL(url) }
                        } label: {
                            Label("Privacy policy", systemImage: "hand.raised")
                        }
                        Button {
                            if let url = URL(string: "https://photoview.io/contact") { openURL(url) }
                        } label: {
                            Label("PhotoView support", systemImage: "questionmark.circle")
                        }
                        if !demoMode {
                            Button(role: .destructive) { Task { await model.signOut() } } label: {
                                Label("Sign out", systemImage: "rectangle.portrait.and.arrow.right")
                            }
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                    }
                }
            }
        }
    }
}

private struct GalleryCard: View {
    let gallery: MobileGallery

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            AsyncImage(url: gallery.coverUrl) { phase in
                switch phase {
                case .success(let image): image.resizable().scaledToFill()
                case .failure: Rectangle().fill(.quaternary).overlay(Image(systemName: "photo"))
                default: Rectangle().fill(.quaternary).overlay(ProgressView())
                }
            }
            .frame(height: 150)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            Text(gallery.name).font(.headline).lineLimit(2)
            HStack {
                Text("\(gallery.imageCount) item\(gallery.imageCount == 1 ? "" : "s")")
                Spacer()
                Text(gallery.privacy)
            }
            .font(.caption)
            .foregroundStyle(.secondary)
        }
        .padding(10)
        .background(.background, in: RoundedRectangle(cornerRadius: 16))
        .shadow(color: .black.opacity(0.08), radius: 10, y: 4)
    }
}
