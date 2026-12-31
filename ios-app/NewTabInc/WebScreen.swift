import SwiftUI
import WebKit

/// New Tab Inc for iPhone and iPad: a window onto the live newtabinc.com, so the app always matches the website.
struct WebScreen: UIViewRepresentable {
    static let home = URL(string: "https://newtabinc.com/")!

    static func isOurs(_ url: URL?) -> Bool {
        guard let url, url.scheme == "https" else { return false }
        return url.host == "newtabinc.com" || url.host == "www.newtabinc.com"
    }

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        if #available(iOS 15.4, *) { config.preferences.isElementFullscreenEnabled = true }
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        web.allowsBackForwardNavigationGestures = true
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 11 / 255, green: 7 / 255, blue: 5 / 255, alpha: 1)
        // Tests can start on another page of the site with: -startURL https://newtabinc.com/...
        let asked = UserDefaults.standard.string(forKey: "startURL").flatMap(URL.init(string:))
        web.load(URLRequest(url: Self.isOurs(asked) ? asked! : Self.home))
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        private func openOutside(_ url: URL) {
            if ["http", "https", "mailto"].contains(url.scheme ?? "") { UIApplication.shared.open(url) }
        }

        // Our own pages stay in the app. Everything else opens in the normal browser.
        func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url else { return decisionHandler(.cancel) }
            if let frame = action.targetFrame, !frame.isMainFrame { return decisionHandler(.allow) }
            if WebScreen.isOurs(url) || url.isFileURL || url.scheme == "about" {
                if action.targetFrame == nil { web.load(action.request); return decisionHandler(.cancel) }
                return decisionHandler(.allow)
            }
            openOutside(url)
            decisionHandler(.cancel)
        }

        func webView(_ web: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            let e = error as NSError
            if e.code == NSURLErrorCancelled || (e.domain == "WebKitErrorDomain" && e.code == 102) { return } // stopped on purpose
            let failed = e.userInfo[NSURLErrorFailingURLErrorKey] as? URL
            guard let page = Bundle.main.url(forResource: "offline", withExtension: "html"),
                  var parts = URLComponents(url: page, resolvingAgainstBaseURL: false) else { return }
            parts.queryItems = [URLQueryItem(name: "to", value: (WebScreen.isOurs(failed) ? failed! : WebScreen.home).absoluteString)]
            web.loadFileURL(parts.url!, allowingReadAccessTo: page)
        }

        // A game used up the memory: reload instead of leaving a blank screen
        func webViewWebContentProcessDidTerminate(_ web: WKWebView) { web.reload() }

        func webView(_ web: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                     type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(["newtabinc.com", "www.newtabinc.com"].contains(origin.host) ? .grant : .deny)
        }

        // Pop-up messages from games
        private func show(_ alert: UIAlertController, over web: WKWebView, otherwise: () -> Void) {
            guard var top = web.window?.rootViewController else { return otherwise() }
            while let next = top.presentedViewController { top = next }
            top.present(alert, animated: true)
        }

        func webView(_ web: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            show(a, over: web) { completionHandler() }
        }

        func webView(_ web: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            show(a, over: web) { completionHandler(false) }
        }

        func webView(_ web: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
            let a = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
            a.addTextField { $0.text = defaultText }
            a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { [weak a] _ in completionHandler(a?.textFields?.first?.text) })
            show(a, over: web) { completionHandler(nil) }
        }
    }
}
