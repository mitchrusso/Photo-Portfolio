import SwiftUI

struct GalleryDetailView: View {
    let gallery: MobileGallery
    @AppStorage("show-gallery-labels") private var showLabels = false
    @AppStorage("show-photo-information") private var showPhotoInformation = false
    @State private var selectedPhoto: MobilePhoto?
    @State private var showingQR = false
    @State private var presentedOpeningPhoto = false

    var body: some View {
        ScrollView {
            LazyVStack(spacing: 12) {
                ForEach(gallery.photos) { photo in
                    Button { selectedPhoto = photo } label: {
                        PortfolioImageTile(photo: photo, showInformation: showPhotoInformation)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Open \(photo.title.isEmpty ? photo.fileName : photo.title)")
                }
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 12)
        }
        .background(Color.black)
        .navigationTitle(showLabels ? gallery.name : "")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.black, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                ShareLink(item: gallery.shareUrl, subject: Text(gallery.name), message: Text("View \(gallery.name) on PhotoView")) {
                    Image(systemName: "square.and.arrow.up")
                }
                .accessibilityLabel("Share portfolio")
                Button { showingQR = true } label: {
                    Image(systemName: "qrcode")
                }
                .accessibilityLabel("Show QR code")
            }
        }
        .fullScreenCover(item: $selectedPhoto) { photo in
            MediaViewer(gallery: gallery, startingPhotoID: photo.id)
        }
        .sheet(isPresented: $showingQR) {
            QRShareView(title: gallery.name, url: gallery.shareUrl)
                .presentationDetents([.medium])
        }
        .onAppear {
            guard !presentedOpeningPhoto, let firstPhoto = gallery.photos.first else { return }
            presentedOpeningPhoto = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                selectedPhoto = firstPhoto
            }
        }
        .tint(.white)
    }
}

private struct PortfolioImageTile: View {
    let photo: MobilePhoto
    let showInformation: Bool

    private var aspectRatio: CGFloat {
        guard let width = photo.width, let height = photo.height, width > 0, height > 0 else { return 3 / 2 }
        return CGFloat(width) / CGFloat(height)
    }

    var body: some View {
        VStack(spacing: 0) {
            ZStack {
                Color.black
                AsyncImage(url: photo.thumbnailUrl ?? photo.displayUrl) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFit()
                    case .failure:
                        Image(systemName: "exclamationmark.triangle")
                            .foregroundStyle(.white.opacity(0.75))
                    default:
                        ProgressView().tint(.white)
                    }
                }
                if photo.kind == .video {
                    Image(systemName: "play.fill")
                        .font(.title3.weight(.bold))
                        .padding(14)
                        .background(.black.opacity(0.65), in: Circle())
                        .foregroundStyle(.white)
                }
            }
            .aspectRatio(aspectRatio, contentMode: .fit)
            .frame(maxWidth: .infinity)

            if showInformation && (!photo.title.isEmpty || !(photo.caption ?? "").isEmpty) {
                VStack(alignment: .leading, spacing: 4) {
                    if !photo.title.isEmpty { Text(photo.title).font(.subheadline.weight(.semibold)) }
                    if let caption = photo.caption, !caption.isEmpty {
                        Text(caption).font(.caption).foregroundStyle(.white.opacity(0.68))
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .foregroundStyle(.white)
                .padding(12)
                .background(Color(white: 0.08))
            }
        }
        .background(Color.black)
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(.white.opacity(0.10), lineWidth: 1)
        }
    }
}
