import AVKit
import SwiftUI

struct MediaViewer: View {
    let gallery: MobileGallery
    @Environment(\.dismiss) private var dismiss
    @State private var selectedID: String

    init(gallery: MobileGallery, startingPhotoID: String) {
        self.gallery = gallery
        _selectedID = State(initialValue: startingPhotoID)
    }

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            TabView(selection: $selectedID) {
                ForEach(gallery.photos) { photo in
                    MediaPage(photo: photo)
                        .tag(photo.id)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .automatic))
        }
        .overlay(alignment: .topTrailing) {
            Button { dismiss() } label: {
                Image(systemName: "xmark")
                    .font(.headline)
                    .padding(12)
                    .background(.black.opacity(0.6), in: Circle())
                    .foregroundStyle(.white)
            }
            .padding()
        }
    }
}

private struct MediaPage: View {
    let photo: MobilePhoto

    var body: some View {
        VStack(spacing: 12) {
            Group {
                if photo.kind == .video, let url = photo.displayUrl {
                    VideoPlayer(player: AVPlayer(url: url))
                } else {
                    ZoomableRemoteImage(url: photo.displayUrl ?? photo.thumbnailUrl)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            VStack(spacing: 4) {
                if !photo.title.isEmpty { Text(photo.title).font(.headline) }
                if let caption = photo.caption, !caption.isEmpty { Text(caption).font(.subheadline).foregroundStyle(.white.opacity(0.7)) }
            }
            .foregroundStyle(.white)
            .multilineTextAlignment(.center)
            .padding(.horizontal)
        }
        .padding(.vertical, 50)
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
                image.resizable().scaledToFit().scaleEffect(scale)
            case .failure:
                ContentUnavailableView("Image unavailable", systemImage: "photo.badge.exclamationmark")
                    .foregroundStyle(.white)
            default:
                ProgressView().tint(.white)
            }
        }
        .gesture(MagnificationGesture()
            .onChanged { scale = min(max(steadyScale * $0, 1), 5) }
            .onEnded { _ in steadyScale = scale })
        .onTapGesture(count: 2) {
            withAnimation { scale = scale > 1 ? 1 : 2; steadyScale = scale }
        }
    }
}
