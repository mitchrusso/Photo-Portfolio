import AVKit
import SwiftUI

struct MediaViewer: View {
    let gallery: MobileGallery
    @Environment(\.dismiss) private var dismiss
    @AppStorage("show-photo-information") private var showPhotoInformation = false
    @State private var selectedID: String

    init(gallery: MobileGallery, startingPhotoID: String) {
        self.gallery = gallery
        _selectedID = State(initialValue: startingPhotoID)
    }

    private var selectedIndex: Int {
        gallery.photos.firstIndex(where: { $0.id == selectedID }) ?? 0
    }

    private var canMoveBackward: Bool { selectedIndex > 0 }
    private var canMoveForward: Bool { selectedIndex + 1 < gallery.photos.count }

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()

            TabView(selection: $selectedID) {
                ForEach(gallery.photos) { photo in
                    MediaPage(photo: photo, showInformation: showPhotoInformation)
                        .tag(photo.id)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))

            HStack {
                ViewerArrow(systemName: "chevron.left", enabled: canMoveBackward) {
                    move(by: -1)
                }
                Spacer()
                ViewerArrow(systemName: "chevron.right", enabled: canMoveForward) {
                    move(by: 1)
                }
            }
            .padding(.horizontal, 12)
        }
        .overlay(alignment: .topLeading) {
            Button { dismiss() } label: {
                Image(systemName: "chevron.left")
                    .font(.title3.weight(.bold))
                    .frame(width: 48, height: 48)
                    .background(.black.opacity(0.66), in: Circle())
                    .foregroundStyle(.white)
            }
            .accessibilityLabel("Back to portfolio")
            .padding(.leading, 12)
            .padding(.top, 8)
        }
        .statusBarHidden(true)
    }

    private func move(by offset: Int) {
        let destination = selectedIndex + offset
        guard gallery.photos.indices.contains(destination) else { return }
        withAnimation(.easeOut(duration: 0.18)) {
            selectedID = gallery.photos[destination].id
        }
    }
}

private struct ViewerArrow: View {
    let systemName: String
    let enabled: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: systemName)
                .font(.title3.weight(.bold))
                .frame(width: 48, height: 64)
                .background(.black.opacity(0.52), in: Capsule())
                .foregroundStyle(.white)
        }
        .disabled(!enabled)
        .opacity(enabled ? 1 : 0.18)
        .accessibilityLabel(systemName == "chevron.left" ? "Previous photograph" : "Next photograph")
    }
}

private struct MediaPage: View {
    let photo: MobilePhoto
    let showInformation: Bool

    var body: some View {
        ZStack(alignment: .bottom) {
            Group {
                if photo.kind == .video, let url = photo.displayUrl {
                    VideoPlayer(player: AVPlayer(url: url))
                } else {
                    ZoomableRemoteImage(url: photo.displayUrl ?? photo.thumbnailUrl)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            if showInformation && (!photo.title.isEmpty || !(photo.caption ?? "").isEmpty) {
                VStack(spacing: 4) {
                    if !photo.title.isEmpty { Text(photo.title).font(.subheadline.weight(.semibold)) }
                    if let caption = photo.caption, !caption.isEmpty {
                        Text(caption)
                            .font(.caption)
                            .foregroundStyle(.white.opacity(0.76))
                            .lineLimit(3)
                    }
                }
                .multilineTextAlignment(.center)
                .foregroundStyle(.white)
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .frame(maxWidth: .infinity)
                .background(.black.opacity(0.68))
            }
        }
        .padding(.vertical, 8)
    }
}

private struct ZoomableRemoteImage: View {
    let url: URL?
    @State private var scale: CGFloat = 1
    @State private var steadyScale: CGFloat = 1

    var body: some View {
        AsyncImage(url: url) { phase in
            switch phase {
            case .success(let image):
                image
                    .resizable()
                    .scaledToFit()
                    .scaleEffect(scale)
            case .failure:
                ContentUnavailableView("Image unavailable", systemImage: "photo.badge.exclamationmark")
                    .foregroundStyle(.white)
            default:
                ProgressView().tint(.white)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .contentShape(Rectangle())
        .gesture(MagnificationGesture()
            .onChanged { scale = min(max(steadyScale * $0, 1), 5) }
            .onEnded { _ in steadyScale = scale })
        .onTapGesture(count: 2) {
            withAnimation(.easeInOut(duration: 0.2)) {
                scale = scale > 1 ? 1 : 2
                steadyScale = scale
            }
        }
    }
}
