// The app around the game: full screen (also beside the camera hole), room for the keyboard, the phone's back button, letters at the game's own size. The game itself lies in assets/public (tools/build_app.mjs puts it there).
package com.raisinglara.app;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(KeepFile.class);
        super.onCreate(savedInstanceState);
        if (bridge == null) return;   // a phone without a web view: Capacitor says so on the screen

        WebView web = bridge.getWebView();
        web.getSettings().setTextZoom(100);   // the game has its own "Bigger text"; the phone's would push the buttons out of their places
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        // The page has the whole screen, also under the camera hole: its own styles keep the buttons clear of it (env(safe-area-inset-top)). Only the keyboard takes room away, so nothing hides behind it;
        // the page isn't told about it, or a newer web view would make the room a second time.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        ViewCompat.setOnApplyWindowInsetsListener(getWindow().getDecorView(), (view, insets) -> {
            view.setPadding(0, 0, 0, insets.getInsets(WindowInsetsCompat.Type.ime()).bottom);
            return new WindowInsetsCompat.Builder(insets).setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE).setVisible(WindowInsetsCompat.Type.ime(), false).build();
        });

        // Back is a step back in the page's history, just as in a browser: src/ui/back.js closes what is open, or asks once. The page takes the step itself: a web view's own goBack() jumps over
        // steps that were not made by a tap, and would leave without asking. With no step left the app goes to the background, as it is.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("history.state?.lara ? (history.back(), true) : false", (stepped) -> {
                    if (!"true".equals(stepped)) moveTaskToBack(true);
                });
            }
        });
    }

    /** The bars stay away, also after the keyboard, the file list or a swipe from the edge. */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (!hasFocus) return;
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }
}
