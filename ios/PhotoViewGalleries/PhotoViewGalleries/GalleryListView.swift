import SwiftUI

struct GalleryListView: View {
    @EnvironmentObject private var model: AppModel
    @Environment(\.openURL) private var openURL
    @AppStorage("gallery-browse-layout") private var browseLayout = GalleryBrowseLayout.vertical.rawValue
    @AppStorage("show-gallery-labels") private var showLabels = false
    @AppStorage("show-photo-information") private var showPhotoInformation = false
    let demoMode: Bool

    private var selectedLayout: GalleryBrowseLayout {
        GalleryBrowseLayout(rawValue: browseLayout) ?? .vertical
    }

    var body: some View {
        NavigationStack {
            Group {
                if model.galleries.isEmpty && model.isRefreshing {
                    ProgressView("Loading galleries…")
                } else if model.galleries.isEmpty {
                    ContentUnavailableView(
                        demoMode ? "Demo galleries unavailable" : "No shareable portfolios",
                        systemImage: "photo.on.rectangle.angled",
                        description: Text(demoMode
                            ? "Check your connection and pull to refresh."
                            : "Publish a portfolio or set it to Private link or Password in PhotoView, then pull to refresh.")
                    )
                } else {
                    ScrollView {
                        LazyVStack(spacing: 28) {
                            ForEach(model.portfolioGroups) { group in
                                GalleryCollection(
                                    group: group,
                                    layout: selectedLayout,
                                    portfolios: model.portfolios(in: group),
                                    showLabels: showLabels
                                )
                            }
                        }
                        .padding(.horizontal, 14)
                        .padding(.vertical, 18)
                    }
                    .background(Color.black)
                    .refreshable { await model.refreshVisibleGalleries() }
                }
            }
            .navigationTitle(demoMode ? "PhotoView Demo" : model.user?.workspaceName ?? "Galleries")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(.black, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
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
                        Section("Presentation") {
                            Picker("Portfolio layout", selection: $browseLayout) {
                                Label("Vertical", systemImage: "rectangle.grid.1x2").tag(GalleryBrowseLayout.vertical.rawValue)
                                Label("Horizontal", systemImage: "rectangle.grid.2x2").tag(GalleryBrowseLayout.horizontal.rawValue)
                            }
                            Toggle("Show gallery and portfolio names", isOn: $showLabels)
                            Toggle("Show titles and captions", isOn: $showPhotoInformation)
                        }
                        Section {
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
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                    }
                }
            }
        }
        .tint(.white)
    }
}

private enum GalleryBrowseLayout: String {
    case horizontal
    case vertical
}

private struct GalleryCollection: View {
    let group: MobilePortfolioGroup
    let layout: GalleryBrowseLayout
    let portfolios: [MobileGallery]
    let showLabels: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            if showLabels {
                Text(group.name)
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 2)
            }

            if layout == .horizontal {
                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(spacing: 12) {
                        portfolioLinks(horizontal: true)
                    }
                    .scrollTargetLayout()
                }
                .scrollTargetBehavior(.viewAligned)
            } else {
                LazyVStack(spacing: 14) {
                    portfolioLinks(horizontal: false)
                }
            }
        }
    }

    @ViewBuilder
    private func portfolioLinks(horizontal: Bool) -> some View {
        ForEach(portfolios) { portfolio in
            NavigationLink(value: portfolio) {
                PortfolioCover(portfolio: portfolio, showLabel: showLabels)
                    .frame(width: horizontal ? 310 : nil)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Open \(portfolio.name)")
        }
    }
}

private struct PortfolioCover: View {
    let portfolio: MobileGallery
    let showLabel: Bool

    var body: some View {
        ZStack(alignment: .bottomLeading) {
            AsyncImage(url: portfolio.coverUrl ?? portfolio.photos.first?.displayUrl ?? portfolio.photos.first?.thumbnailUrl) { phase in
                switch phase {
                case .success(let image):
                    image
                        .resizable()
                        .scaledToFill()
                case .failure:
                    Color(white: 0.10)
                        .overlay(Image(systemName: "photo").foregroundStyle(.white.opacity(0.65)))
                default:
                    Color(white: 0.10)
                        .overlay(ProgressView().tint(.white))
                }
            }
            .aspectRatio(4 / 3, contentMode: .fit)
            .frame(maxWidth: .infinity)
            .clipped()

            if showLabel {
                LinearGradient(
                    colors: [.clear, .black.opacity(0.82)],
                    startPoint: .center,
                    endPoint: .bottom
                )
                Text(portfolio.name)
                    .font(.headline)
                    .foregroundStyle(.white)
                    .lineLimit(2)
                    .padding(14)
            }

            if portfolio.photos.contains(where: { $0.kind == .video }) {
                Image(systemName: "play.fill")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(.white)
                    .padding(9)
                    .background(.black.opacity(0.72), in: Circle())
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
                    .padding(10)
            }
        }
        .background(Color.black)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(.white.opacity(0.14), lineWidth: 1)
        }
        .contentShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}
