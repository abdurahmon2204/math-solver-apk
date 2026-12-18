package uz.matematik;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.FileProvider;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import org.json.JSONObject;
import java.io.File;

public class MainActivity extends ComponentActivity {
    private WebView wv;
    private Uri photoUri;
    private ActivityResultLauncher<Uri> cam;
    private ActivityResultLauncher<String> pick;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        cam = registerForActivityResult(new ActivityResultContracts.TakePicture(), ok -> { if (ok) recognize(photoUri); });
        pick = registerForActivityResult(new ActivityResultContracts.GetContent(), u -> { if (u != null) recognize(u); });
        wv = new WebView(this);
        setContentView(wv);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        wv.addJavascriptInterface(new Bridge(), "Android");
        wv.setWebViewClient(new WebViewClient());
        wv.loadUrl("file:///android_asset/index.html");
    }

    class Bridge {
        @JavascriptInterface
        public void camera() {
            runOnUiThread(() -> {
                try {
                    File d = new File(getCacheDir(), "images");
                    d.mkdirs();
                    File f = File.createTempFile("p", ".jpg", d);
                    photoUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fp", f);
                    cam.launch(photoUri);
                } catch (Exception e) { js("onOcrError()"); }
            });
        }
        @JavascriptInterface
        public void gallery() { runOnUiThread(() -> pick.launch("image/*")); }
    }

    private void recognize(Uri u) {
        try {
            InputImage im = InputImage.fromFilePath(this, u);
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(im)
                .addOnSuccessListener(t -> js("onOcr(" + JSONObject.quote(t.getText()) + ")"))
                .addOnFailureListener(e -> js("onOcrError()"));
        } catch (Exception e) { js("onOcrError()"); }
    }

    private void js(String c) { wv.evaluateJavascript(c, null); }
}
