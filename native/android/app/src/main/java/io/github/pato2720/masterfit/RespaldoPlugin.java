package io.github.pato2720.masterfit;

import android.content.ContentResolver;
import android.content.Intent;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Cloud backup without accounts or keys: Android's own file picker lets the person choose where the
 * backup file lives (Google Drive, OneDrive, Dropbox or the phone). The app keeps permission to that one
 * file and rewrites it after each change; the cloud app uploads it.
 */
@CapacitorPlugin(name = "Respaldo")
public class RespaldoPlugin extends Plugin {

    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private static final int FLAGS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;

    /** Create a new backup file wherever the person chooses. */
    @PluginMethod
    public void crear(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/json");
        i.putExtra(Intent.EXTRA_TITLE, call.getString("nombre", "MasterFit respaldo.json"));
        startActivityForResult(call, i, "elegido");
    }

    /** Pick an existing backup file (new phone): it is read and also kept as the place to keep saving. */
    @PluginMethod
    public void abrir(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "application/json", "text/plain", "application/octet-stream" });
        startActivityForResult(call, i, "elegido");
    }

    @ActivityCallback
    private void elegido(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (data == null || data.getData() == null) { call.reject("cancelado", "CANCEL"); return; }
        Uri uri = data.getData();
        ContentResolver cr = getContext().getContentResolver();
        boolean persisted = false;
        try { cr.takePersistableUriPermission(uri, FLAGS); persisted = true; }
        catch (Exception e) {
            try { cr.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) {}
        }
        JSObject o = describe(uri);
        o.put("persistente", persisted);
        call.resolve(o);
    }

    @PluginMethod
    public void escribir(PluginCall call) {
        String u = call.getString("uri"), text = call.getString("texto", "");
        if (u == null) { call.reject("sin archivo", "NOURI"); return; }
        io.execute(() -> {
            try (OutputStream os = getContext().getContentResolver().openOutputStream(Uri.parse(u), "wt")) {
                if (os == null) throw new Exception("no se pudo abrir");
                os.write(text.getBytes(StandardCharsets.UTF_8));
                os.flush();
                JSObject o = new JSObject(); o.put("bytes", text.length()); call.resolve(o);
            } catch (SecurityException e) {
                call.reject("Se perdió el permiso al archivo de respaldo", "PERM", e);
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "No se pudo guardar" : e.getMessage(), "ERR", e);
            }
        });
    }

    @PluginMethod
    public void leer(PluginCall call) {
        String u = call.getString("uri");
        if (u == null) { call.reject("sin archivo", "NOURI"); return; }
        io.execute(() -> {
            try (InputStream is = getContext().getContentResolver().openInputStream(Uri.parse(u))) {
                if (is == null) throw new Exception("no se pudo abrir");
                BufferedReader r = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
                StringBuilder sb = new StringBuilder(); char[] buf = new char[8192]; int n;
                while ((n = r.read(buf)) > 0) sb.append(buf, 0, n);
                JSObject o = new JSObject(); o.put("texto", sb.toString()); call.resolve(o);
            } catch (SecurityException e) {
                call.reject("Se perdió el permiso al archivo de respaldo", "PERM", e);
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "No se pudo leer" : e.getMessage(), "ERR", e);
            }
        });
    }

    /** Whether the app still holds write access to the chosen file. */
    @PluginMethod
    public void estado(PluginCall call) {
        String u = call.getString("uri");
        boolean ok = false;
        if (u != null) {
            for (UriPermission p : getContext().getContentResolver().getPersistedUriPermissions()) {
                if (p.getUri().toString().equals(u) && p.isWritePermission()) { ok = true; break; }
            }
        }
        JSObject o = new JSObject(); o.put("ok", ok); call.resolve(o);
    }

    @PluginMethod
    public void soltar(PluginCall call) {
        String u = call.getString("uri");
        try { if (u != null) getContext().getContentResolver().releasePersistableUriPermission(Uri.parse(u), FLAGS); } catch (Exception ignored) {}
        call.resolve();
    }

    private JSObject describe(Uri uri) {
        JSObject o = new JSObject();
        o.put("uri", uri.toString());
        String name = null;
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) name = c.getString(0);
        } catch (Exception ignored) {}
        o.put("nombre", name == null ? "respaldo" : name);
        String a = uri.getAuthority() == null ? "" : uri.getAuthority();
        String lugar;
        if (a.contains("com.google.android.apps.docs")) lugar = "Google Drive";
        else if (a.contains("onedrive") || a.contains("skydrive")) lugar = "OneDrive";
        else if (a.contains("dropbox")) lugar = "Dropbox";
        else if (a.contains("externalstorage") || a.contains("media") || a.contains("downloads")) lugar = "este teléfono";
        else lugar = "la nube";
        o.put("lugar", lugar);
        return o;
    }
}
