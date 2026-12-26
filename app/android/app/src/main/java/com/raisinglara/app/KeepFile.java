// Puts a text file into the phone's Downloads ("Save the file" in Settings). A download as in a browser does nothing inside an app. Called by src/core/phoneApp.js.
package com.raisinglara.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore.Downloads;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "KeepFile")
public class KeepFile extends Plugin {

    /** { name, text } → { name }: the name it really got (the phone adds a number when there is one like it). */
    @PluginMethod
    public void toDownloads(PluginCall call) {
        String name = call.getString("name"), text = call.getString("text");
        if (name == null || text == null) {
            call.reject("No name or no text");
            return;
        }
        ContentResolver files = getContext().getContentResolver();
        Uri file = null;
        try {
            ContentValues about = new ContentValues();
            about.put(Downloads.DISPLAY_NAME, name);
            about.put(Downloads.MIME_TYPE, "text/plain");
            about.put(Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            about.put(Downloads.IS_PENDING, 1);   // nobody sees half a file
            file = files.insert(Downloads.EXTERNAL_CONTENT_URI, about);
            if (file == null) throw new IOException("No room in Downloads");
            try (OutputStream out = files.openOutputStream(file)) {
                out.write(text.getBytes(StandardCharsets.UTF_8));
            }
            about.clear();
            about.put(Downloads.IS_PENDING, 0);
            files.update(file, about, null, null);
            call.resolve(new JSObject().put("name", nameOf(files, file, name)));
        } catch (Exception e) {
            if (file != null) files.delete(file, null, null);
            call.reject("The file could not be kept", e);
        }
    }

    private static String nameOf(ContentResolver files, Uri file, String asked) {
        try (Cursor c = files.query(file, new String[] { Downloads.DISPLAY_NAME }, null, null, null)) {
            return c != null && c.moveToFirst() ? c.getString(0) : asked;
        }
    }
}
