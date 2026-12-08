package expo.modules.nzila

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.provider.CallLog
import android.provider.Settings
import android.telephony.TelephonyManager
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

class NzilaCallService : Service() {
  companion object {
    var onCallEvent: ((Map<String, Any?>) -> Unit)? = null
  }

  private var telephonyManager: TelephonyManager? = null
  @Suppress("DEPRECATION")
  private var listener: android.telephony.PhoneStateListener? = null
  private var overlayView: View? = null
  private var phoneEdit: EditText? = null
  private var titleEdit: EditText? = null
  private var contentEdit: EditText? = null
  private var currentPhone = ""

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    createNotificationChannel()
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val notification = buildNotification("Nzila is ready to detect calls")
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(2001, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(2001, notification)
    }
    startListening()
    return START_STICKY
  }

  override fun onDestroy() {
    stopListening()
    removeOverlay()
    super.onDestroy()
  }

  private fun startListening() {
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) return
    telephonyManager = getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager

    @Suppress("DEPRECATION")
    listener = object : android.telephony.PhoneStateListener() {
      override fun onCallStateChanged(state: Int, incomingNumber: String?) {
        handleCallState(state, incomingNumber)
      }
    }
    @Suppress("DEPRECATION")
    telephonyManager?.listen(listener, android.telephony.PhoneStateListener.LISTEN_CALL_STATE)
  }

  private fun stopListening() {
    @Suppress("DEPRECATION")
    listener?.let { telephonyManager?.listen(it, android.telephony.PhoneStateListener.LISTEN_NONE) }
    listener = null
  }

  private fun handleCallState(state: Int, incomingNumber: String?) {
    val eventState = when (state) {
      TelephonyManager.CALL_STATE_RINGING -> "incoming"
      TelephonyManager.CALL_STATE_OFFHOOK -> "active"
      else -> "idle"
    }

    if (eventState == "idle") {
      if (overlayView != null) saveDraftOnly()
      removeOverlay()
      onCallEvent?.invoke(mapOf("state" to "idle", "phone" to ""))
      return
    }

    if (!incomingNumber.isNullOrBlank()) currentPhone = incomingNumber
    if (currentPhone.isBlank()) currentPhone = latestCallNumber()

    val event = mapOf("state" to eventState, "phone" to currentPhone)
    onCallEvent?.invoke(event)
    showOverlay(currentPhone)
  }

  private fun latestCallNumber(): String {
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALL_LOG) != PackageManager.PERMISSION_GRANTED) return ""
    return try {
      val cursor = contentResolver.query(CallLog.Calls.CONTENT_URI, arrayOf(CallLog.Calls.NUMBER), null, null, "${CallLog.Calls.DATE} DESC")
      cursor?.use { result ->
        if (result.moveToFirst()) result.getString(0)?.toString().orEmpty() else ""
      }.orEmpty()
    } catch (_: Exception) { "" }
  }

  private fun showOverlay(phone: String) {
    if (!Settings.canDrawOverlays(this)) return
    if (overlayView != null) {
      phoneEdit?.setText(phone)
      return
    }

    val prefs = getSharedPreferences("nzila_call_draft", Context.MODE_PRIVATE)
    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(32, 32, 32, 32)
      setBackgroundColor(Color.parseColor("#F31A2236"))
    }

    val title = TextView(this).apply {
      text = "NZILA  •  CALL NOTE"
      setTextColor(Color.parseColor("#C4B5FD"))
      textSize = 13f
      typeface = Typeface.DEFAULT_BOLD
      setPadding(0, 0, 0, 24)
    }

    phoneEdit = EditText(this).apply {
      setText(phone.ifBlank { prefs.getString("phone", "") })
      hint = "Phone number"
      setHintTextColor(Color.parseColor("#8992AA"))
      setTextColor(Color.WHITE)
      setPadding(24, 18, 24, 18)
      setBackgroundColor(Color.parseColor("#252F48"))
    }

    titleEdit = EditText(this).apply {
      setText(prefs.getString("title", ""))
      hint = "Call title"
      setHintTextColor(Color.parseColor("#8992AA"))
      setTextColor(Color.WHITE)
      setPadding(24, 18, 24, 18)
      setBackgroundColor(Color.parseColor("#252F48"))
    }

    contentEdit = EditText(this).apply {
      setText(prefs.getString("content", ""))
      hint = "Type while you talk…"
      setHintTextColor(Color.parseColor("#8992AA"))
      setTextColor(Color.WHITE)
      setPadding(24, 18, 24, 18)
      setBackgroundColor(Color.parseColor("#252F48"))
      minHeight = 260
      gravity = Gravity.TOP
    }

    val saveButton = Button(this).apply {
      text = "SAVE NOTE"
      setTextColor(Color.WHITE)
      setBackgroundColor(Color.parseColor("#7C3AED"))
      setOnClickListener { saveDraftAndNotify() }
    }

    val closeButton = Button(this).apply {
      text = "CLOSE"
      setTextColor(Color.parseColor("#C4B5FD"))
      setBackgroundColor(Color.parseColor("#252F48"))
      setOnClickListener { saveDraftOnly(); removeOverlay() }
    }

    val buttonRow = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      addView(saveButton, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { marginEnd = 12 })
      addView(closeButton, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { marginStart = 12 })
    }

    listOf(phoneEdit!!, titleEdit!!, contentEdit!!).forEach {
      root.addView(it, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = 18 })
    }
    root.addView(title)
    root.addView(buttonRow)

    val scroll = ScrollView(this).apply { addView(root) }

    val params = WindowManager.LayoutParams(
      (resources.displayMetrics.widthPixels * 0.92).toInt(),
      WindowManager.LayoutParams.WRAP_CONTENT,
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
      PixelFormat.TRANSLUCENT
    ).apply {
      gravity = Gravity.BOTTOM
      y = 48
    }

    val manager = getSystemService(WINDOW_SERVICE) as WindowManager
    try {
      manager.addView(scroll, params)
      overlayView = scroll
    } catch (_: Exception) { }
  }

  private fun saveDraftOnly() {
    val prefs = getSharedPreferences("nzila_call_draft", Context.MODE_PRIVATE)
    prefs.edit()
      .putString("phone", phoneEdit?.text?.toString()?.trim().orEmpty())
      .putString("title", titleEdit?.text?.toString()?.trim().orEmpty())
      .putString("content", contentEdit?.text?.toString()?.trim().orEmpty())
      .apply()
  }

  private fun saveDraftAndNotify() {
    saveDraftOnly()
    val phone = phoneEdit?.text?.toString()?.trim().orEmpty()
    val title = titleEdit?.text?.toString()?.trim().orEmpty().ifEmpty { "Call notes" }
    val content = contentEdit?.text?.toString()?.trim().orEmpty()
    if (phone.isEmpty() || content.isEmpty()) {
      onCallEvent?.invoke(mapOf("state" to "validation", "message" to "Enter a phone number and conversation notes."))
      return
    }
    getSharedPreferences("nzila_pending_call_note", Context.MODE_PRIVATE).edit()
      .putBoolean("pending", true)
      .putString("phone", phone)
      .putString("title", title)
      .putString("content", content)
      .apply()
    onCallEvent?.invoke(mapOf("state" to "save", "phone" to phone, "title" to title, "content" to content))
    getSharedPreferences("nzila_call_draft", Context.MODE_PRIVATE).edit().clear().apply()
    removeOverlay()
  }

  private fun removeOverlay() {
    overlayView?.let {
      try { (getSystemService(WINDOW_SERVICE) as WindowManager).removeView(it) } catch (_: Exception) { }
    }
    overlayView = null
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val manager = getSystemManager()
      manager.createNotificationChannel(NotificationChannel("nzila-call-service", "Call note monitoring", NotificationManager.IMPORTANCE_LOW))
    }
  }

  private fun getSystemManager() = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  private fun buildNotification(text: String): android.app.Notification {
    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)?.apply { addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP) }
    val pending = if (launchIntent != null) PendingIntent.getActivity(this, 2002, launchIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) else null
    return NotificationCompat.Builder(this, "nzila-call-service")
      .setSmallIcon(android.R.drawable.ic_menu_call)
      .setContentTitle("Nzila call notes")
      .setContentText(text)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setOngoing(true)
      .setContentIntent(pending)
      .build()
  }
}
