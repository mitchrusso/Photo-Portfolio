import SwiftUI

struct GalleryDetailView: View {
    let gallery: MobileGallery
    @State private var selectedPhoto: MobilePhoto?
    @State private var showingQR = false

    private let columns = [GridItem(.adaptive(minimum: 110), spacing: 3)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                if !gallery.description.isEmpty {
                    Text(gallery.description)
                        .foregroundStyle(.secondary)
                        .padding(.horizontal)
                }
                HStack(spacing: 12) {
                    ShareLink(item: gallery.shareUrl, subject: Text(gallery.name), message: Text("View \(gallery.name) on PhotoView")) {
                        Label("Share gallery", systemImage: "square.and.arrow.up")
                    }
                    .buttonStyle(.borderedProminent)
                    Button { showingQR = true } label: {
                        Label("QR code", systemImage: "qrcode")
                    }
                    .buttonStyle(.bordered)
                }
                .padding(.horizontal)

                LazyVGrid(columns: columns, spacing: 3) {
                    ForEach(gallery.photos) { photo in
                        Button { selectedPhoto = photo } label: {
                            ZStack(alignment: .topTrailing) {
                                AsyncImage(url: photo.thumbnailUrl ?? photo.displayUrl) { phase in
                                    switch phase {
                                    case .success(let image): image.resizable().scaledToFill()
                                    case .failure: Color.black.overlay(Image(systemName: "exclamationmark.triangle").foregroundStyle(.white))
                                    default: Color.black.overlay(ProgressView().tint(.white))
                                    }
                                }
                                .frame(minHeight: 112)
                                .aspectRatio(1, contentMode: .fill)
                                .clipped()
                                if photo.kind == .video {
                                    Image(systemName: "play.fill")
                                        .padding(7)
                                        .background(.black.opacity(0.65), in: Circle())
                                        .foregroundStyle(.white)
                                        .padding(7)
                                }
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .padding(.vertical)
        }
        .navigationTitle(gallery.name)
        .navigationBarTitleDisplayMode(.inline)
        .fullScreenCover(item: $selectedPhoto) { photo in
            MediaViewer(gallery: gallery, startingPhotoID: photo.id)
        }
        .sheet(isPresented: $showingQR) {
            QRShareView(title: gallery.name, url: gallery.shareUrl)
                .presentationDetents([.medium])
        }
    }
}
