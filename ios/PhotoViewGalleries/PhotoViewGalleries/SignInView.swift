import SwiftUI

struct SignInView: View {
    @EnvironmentObject private var model: AppModel
    @State private var email = ""
    @State private var isSending = false
    @State private var isOpeningDemo = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    PhotoViewMark()
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Share your galleries from anywhere.")
                            .font(.largeTitle.bold())
                        Text("Sign in with the email address already connected to PhotoView. We’ll send a secure one-time link—no password required.")
                            .foregroundStyle(.secondary)
                            .lineSpacing(4)
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("PhotoView email").font(.subheadline.weight(.semibold))
                        TextField("you@example.com", text: $email)
                            .textContentType(.emailAddress)
                            .textInputAutocapitalization(.never)
                            .keyboardType(.emailAddress)
                            .autocorrectionDisabled()
                            .padding(14)
                            .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 12))
                            .submitLabel(.go)
                            .onSubmit { sendLink() }
                    }

                    Button(action: sendLink) {
                        HStack {
                            if isSending { ProgressView().tint(.white) }
                            Text(isSending ? "Sending secure link…" : "Email my secure app link")
                            Spacer()
                            Image(systemName: "arrow.right")
                        }
                        .font(.headline)
                        .foregroundStyle(.white)
                        .padding()
                        .background(Color("PhotoViewGreen"), in: RoundedRectangle(cornerRadius: 12))
                    }
                    .disabled(isSending)

                    Button {
                        guard !isOpeningDemo else { return }
                        isOpeningDemo = true
                        Task {
                            await model.startDemo()
                            isOpeningDemo = false
                        }
                    } label: {
                        HStack {
                            if isOpeningDemo { ProgressView() }
                            Image(systemName: "photo.on.rectangle.angled")
                            Text(isOpeningDemo ? "Opening demo…" : "Explore demo galleries")
                        }
                        .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                    .controlSize(.large)
                    .disabled(isSending || isOpeningDemo)

                    Text("No account or email is required for the read-only demo.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .center)

                    Label("This companion app does not sell subscriptions or change gallery settings.", systemImage: "lock.shield")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                .padding(24)
            }
            .background(Color("PhotoViewCream").ignoresSafeArea())
        }
    }

    private func sendLink() {
        guard !isSending else { return }
        isSending = true
        Task {
            await model.requestLogin(email: email)
            isSending = false
        }
    }
}

struct WaitingForEmailView: View {
    @EnvironmentObject private var model: AppModel
    let email: String

    var body: some View {
        VStack(spacing: 22) {
            PhotoViewMark()
            Image(systemName: "envelope.badge.shield.half.filled")
                .font(.system(size: 54))
                .foregroundStyle(Color("PhotoViewGold"))
            Text("Check your email")
                .font(.largeTitle.bold())
            Text("If \(email) belongs to an eligible PhotoView account, the secure link will return you to this app.")
                .multilineTextAlignment(.center)
                .foregroundStyle(.secondary)
            Button("Use a different email") { model.requestAnotherLink() }
                .buttonStyle(.bordered)
        }
        .padding(28)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color("PhotoViewCream").ignoresSafeArea())
    }
}

struct PhotoViewMark: View {
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "camera.aperture")
                .font(.title2.weight(.semibold))
                .frame(width: 44, height: 44)
                .background(Color("PhotoViewGold"), in: RoundedRectangle(cornerRadius: 12))
                .foregroundStyle(.black)
            Text("PhotoView Galleries")
                .font(.title3.weight(.semibold))
        }
    }
}
