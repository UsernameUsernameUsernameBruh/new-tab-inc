package com.newtabinc.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.*;
import android.widget.FrameLayout;
import java.util.ArrayList;
import java.util.List;

/** New Tab Inc for Android: a window onto the live newtabinc.com, so the app always matches the website. */
public class MainActivity extends Activity {
    static final String HOME = "https://newtabinc.com/";
    static final int PICK_FILE = 1, ASK_PERMISSION = 2;
    private FrameLayout root;
    private WebView web;
    private View fullView;
    private WebChromeClient.CustomViewCallback fullDone;
    private ValueCallback<Uri[]> fileDone;
    private PermissionRequest asked;

    static boolean isOurs(Uri u) {
        return u != null && "https".equals(u.getScheme()) && ("newtabinc.com".equals(u.getHost()) || "www.newtabinc.com".equals(u.getHost()));
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.dark));
        setContentView(root);
        // Keep the page clear of the status bar, camera hole and keyboard
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (fullView != null) { v.setPadding(0, 0, 0, 0); return in; }
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        makeWeb();
        if (state == null || web.restoreState(state) == null) web.loadUrl(startPage(getIntent()));
    }

    private String startPage(Intent i) { return i != null && isOurs(i.getData()) ? i.getDataString() : HOME; }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (isOurs(i.getData())) web.loadUrl(i.getDataString()); }

    private void openOutside(Uri u) {
        String s = u.getScheme();
        if (!"https".equals(s) && !"http".equals(s) && !"mailto".equals(s)) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
    }

    private void makeWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.dark));
        root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setAllowFileAccess(false);
        s.setSupportMultipleWindows(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || isOurs(r.getUrl())) return false;
                openOutside(r.getUrl());
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadUrl("file:///android_asset/offline.html?to=" + Uri.encode(isOurs(r.getUrl()) ? r.getUrl().toString() : HOME));
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // A game used up the phone's memory: start fresh instead of closing the app
                root.removeView(v); v.destroy(); makeWeb(); web.loadUrl(HOME);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View v, CustomViewCallback done) {
                if (fullView != null) { done.onCustomViewHidden(); return; }
                fullView = v; fullDone = done;
                web.setVisibility(View.GONE);
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                bars(false);
            }
            @Override public void onHideCustomView() { leaveFull(); }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
                if (fileDone != null) fileDone.onReceiveValue(null);
                fileDone = done;
                try { startActivityForResult(p.createIntent(), PICK_FILE); return true; }
                catch (Exception e) { fileDone = null; return false; }
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!isOurs(r.getOrigin())) { r.deny(); return; }
                List<String> need = new ArrayList<>();
                for (String x : r.getResources()) {
                    String p = PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x) ? Manifest.permission.RECORD_AUDIO
                        : PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x) ? Manifest.permission.CAMERA : null;
                    if (p == null) { r.deny(); return; }
                    if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
                }
                if (need.isEmpty()) { r.grant(r.getResources()); return; }
                if (asked != null) asked.deny();
                asked = r;
                requestPermissions(need.toArray(new String[0]), ASK_PERMISSION);
            }
        });
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] got) {
        super.onRequestPermissionsResult(code, names, got);
        if (code != ASK_PERMISSION || asked == null) return;
        boolean all = got.length > 0;
        for (int g : got) all &= g == PackageManager.PERMISSION_GRANTED;
        if (all) asked.grant(asked.getResources()); else asked.deny();
        asked = null;
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != PICK_FILE || fileDone == null) return;
        fileDone.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        fileDone = null;
    }

    private void bars(boolean show) {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (show) c.show(WindowInsets.Type.systemBars()); else c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(show ? 0 : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
        root.requestApplyInsets();
    }

    private void leaveFull() {
        if (fullView == null) return;
        root.removeView(fullView); fullView = null;
        web.setVisibility(View.VISIBLE);
        bars(true);
        fullDone.onCustomViewHidden();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (fullView != null) leaveFull();
        else if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { root.removeAllViews(); web.destroy(); super.onDestroy(); }
}
