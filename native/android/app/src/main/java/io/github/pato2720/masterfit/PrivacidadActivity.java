package io.github.pato2720.masterfit;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.ScrollView;
import android.widget.TextView;

/** Shown by Health Connect when the person asks why MasterFit wants access to health data. */
public class PrivacidadActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        TextView t = new TextView(this);
        int pad = (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 24, getResources().getDisplayMetrics());
        t.setPadding(pad, pad * 2, pad, pad);
        t.setTextColor(Color.WHITE);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        t.setLineSpacing(0, 1.25f);
        t.setText(
            "Privacidad de MasterFit\n\n" +
            "MasterFit lee de Health Connect tus calorías activas, entrenamientos, pasos y peso para mostrarlos junto a tus comidas y ajustar tus metas.\n\n" +
            "Esos datos se quedan en tu teléfono. Solo salen si tú eliges un archivo de respaldo (por ejemplo en Google Drive), y en ese caso van a tu propia cuenta.\n\n" +
            "MasterFit no escribe ni borra nada en Health Connect, no tiene servidores propios y no comparte tus datos con nadie. " +
            "Las fotos de comida que analizas se envían a Google Gemini con tu propia clave.\n\n" +
            "Puedes quitar el acceso cuando quieras en Health Connect > Permisos de apps > MasterFit."
        );
        ScrollView s = new ScrollView(this);
        s.setBackgroundColor(Color.BLACK);
        s.addView(t);
        setContentView(s);
    }
}
