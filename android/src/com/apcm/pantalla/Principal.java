package com.apcm.pantalla;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.admin.DevicePolicyManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.PowerManager;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Muestra la pantalla de publicidad (la web de APCM) y bloquea el celular.
 * Qué se muestra, el encendido, el apagado y el desbloqueo se manejan desde ap-cm.vercel.app/control/.
 */
public class Principal extends Activity {
  private static final String DIRECCION = "https://ap-cm.vercel.app/pantalla/?app=1";
  private final Handler reloj = new Handler();
  private WebView web;
  private boolean bloqueado = true;
  private boolean fijadoPedido = false;
  private BroadcastReceiver alApagar;

  @Override
  protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    bloqueado = preferencias().getBoolean("bloqueado", true);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
        | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);

    web = new WebView(this);
    web.setBackgroundColor(0xFF000000);
    web.setLongClickable(false);
    web.setHapticFeedbackEnabled(false);
    WebSettings ajustes = web.getSettings();
    ajustes.setJavaScriptEnabled(true);
    ajustes.setDomStorageEnabled(true);
    ajustes.setAllowFileAccess(false);
    ajustes.setMediaPlaybackRequiresUserGesture(false); // la música arranca sola
    web.addJavascriptInterface(new Puente(), "AndroidQuiosco");
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        return !url.startsWith("https://ap-cm.vercel.app/pantalla/"); // nunca se sale de la publicidad
      }

      @Override
      public void onReceivedError(WebView v, WebResourceRequest pedido, WebResourceError error) {
        if (!pedido.isForMainFrame()) return;
        // Primera vez sin internet: reintenta solo.
        reloj.postDelayed(new Runnable() {
          public void run() { web.loadUrl(DIRECCION); }
        }, 15000);
      }
    });
    setContentView(web);
    web.loadUrl(DIRECCION);

    // Si alguien aprieta el botón de encendido, la pantalla vuelve a prenderse.
    alApagar = new BroadcastReceiver() {
      @Override
      public void onReceive(Context c, Intent i) {
        if (bloqueado) despertar();
      }
    };
    registerReceiver(alApagar, new IntentFilter(Intent.ACTION_SCREEN_OFF));
  }

  @Override
  protected void onDestroy() {
    unregisterReceiver(alApagar);
    super.onDestroy();
  }

  @SuppressWarnings("deprecation")
  private void despertar() {
    PowerManager energia = (PowerManager) getSystemService(POWER_SERVICE);
    energia.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "pantalla:despertar").acquire(3000);
  }

  private SharedPreferences preferencias() {
    return getSharedPreferences("pantalla", MODE_PRIVATE);
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.onResume();
    aplicarBloqueo();
  }

  @Override
  public void onWindowFocusChanged(boolean foco) {
    super.onWindowFocusChanged(foco);
    if (foco && bloqueado) sinBarras();
  }

  private void sinBarras() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }

  private void aplicarBloqueo() {
    DevicePolicyManager politicas = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
    ComponentName admin = new ComponentName(this, Administrador.class);
    boolean propietaria = politicas.isDeviceOwnerApp(getPackageName());
    boolean fijada = ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;

    if (propietaria) {
      ComponentName inicio = new ComponentName(this, getPackageName() + ".Inicio");
      getPackageManager().setComponentEnabledSetting(inicio,
          bloqueado ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
      politicas.setKeyguardDisabled(admin, bloqueado);
      politicas.setStatusBarDisabled(admin, bloqueado);
      if (bloqueado) {
        politicas.setLockTaskPackages(admin, new String[] { getPackageName() });
        sinFunciones(politicas, admin);
        politicas.setGlobalSetting(admin, "stay_on_while_plugged_in", "7");
        politicas.addUserRestriction(admin, "no_safe_boot");
        IntentFilter filtro = new IntentFilter(Intent.ACTION_MAIN);
        filtro.addCategory(Intent.CATEGORY_HOME);
        filtro.addCategory(Intent.CATEGORY_DEFAULT);
        politicas.addPersistentPreferredActivity(admin, filtro, inicio);
      } else {
        politicas.clearPackagePersistentPreferredActivities(admin, getPackageName());
        politicas.clearUserRestriction(admin, "no_safe_boot");
      }
    }

    if (bloqueado) {
      sinBarras();
      // Con propietaria el bloqueo es total y sin preguntar. Sin eso, Android pide confirmar "Fijar pantalla".
      if (!fijada && (propietaria || !fijadoPedido)) {
        fijadoPedido = true;
        startLockTask();
      }
    } else {
      if (fijada) stopLockTask();
      getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
    }
  }

  // Android 9 en adelante: sin menú de apagado, sin notificaciones, sin inicio ni recientes.
  private void sinFunciones(DevicePolicyManager politicas, ComponentName admin) {
    try {
      DevicePolicyManager.class.getMethod("setLockTaskFeatures", ComponentName.class, int.class).invoke(politicas, admin, 0);
    } catch (Exception versionVieja) {
      // Antes de Android 9 el modo quiosco ya viene sin esas funciones.
    }
  }

  // Bloqueado: ningún toque ni botón llega a ningún lado.
  @Override
  public boolean dispatchTouchEvent(MotionEvent e) {
    return bloqueado || super.dispatchTouchEvent(e);
  }

  @Override
  public boolean dispatchKeyEvent(KeyEvent e) {
    return bloqueado || super.dispatchKeyEvent(e);
  }

  @Override
  public void onBackPressed() {
    if (!bloqueado) super.onBackPressed();
  }

  /** Lo que la página puede pedirle a la app. */
  private class Puente {
    @JavascriptInterface
    public void quiosco(final boolean si) {
      runOnUiThread(new Runnable() {
        public void run() {
          if (si == bloqueado) return;
          bloqueado = si;
          fijadoPedido = false;
          preferencias().edit().putBoolean("bloqueado", si).apply();
          aplicarBloqueo();
        }
      });
    }

    /** Volumen de la música (0 a 100). Con el celular bloqueado los botones no andan: se maneja desde el tablero. */
    @JavascriptInterface
    public void volumen(final int porciento) {
      AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
      int maximo = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
      try {
        audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(maximo * Math.max(0, Math.min(100, porciento)) / 100f), 0);
      } catch (SecurityException noMolestar) {
        // Con "No molestar" activado Android puede negar el cambio.
      }
    }

    @JavascriptInterface
    public void brillo(final boolean encendida) {
      runOnUiThread(new Runnable() {
        public void run() {
          WindowManager.LayoutParams p = getWindow().getAttributes();
          p.screenBrightness = encendida ? WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE : 0f;
          getWindow().setAttributes(p);
        }
      });
    }
  }
}
