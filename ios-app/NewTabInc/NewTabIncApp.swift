import SwiftUI

@main
struct NewTabIncApp: App {
    var body: some Scene {
        WindowGroup {
            WebScreen()
                .background(Color(red: 11 / 255, green: 7 / 255, blue: 5 / 255).ignoresSafeArea())
                .preferredColorScheme(.dark)
        }
    }
}
