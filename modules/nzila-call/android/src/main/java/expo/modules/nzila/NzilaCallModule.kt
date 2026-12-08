package expo.modules.nzila

import android.Manifest
import android.app.Activity
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.telephony.TelephonyCallback
import android.telephony.TelephonyManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NzilaCallModule : Module() {
  private var telephonyManager: TelephonyManager? = null
  private var callback: TelephonyCallback? = null
  @Suppress("DEPRECATION")
  private var phoneStateListener: android.telephony.PhoneStateListener? = null
  private var pendingCall: Map<String, Any?>? = null

  override fun definition() = ModuleDefinition {
    Name("NzilaCall")

    Events("onCallEvent")

    Function("startListener") { startListener() }
    Function("stopListener") { stopListener() }
    Function("getPendingCall") { pendingCall }
    Function("getPendingCallNote") {
      val prefs = context().getSharedPreferences("nzila_pending_call_note", Context.MODE_PRIVATE)
      if (!prefs.getBoolean("pending", false)) null else mapOf(
        "phone" to prefs.getString("phone", "").orEmpty(),
        "title" to prefs.getString("title", "Call notes").orEmpty(),
        "content" to prefs.getString("content", "").orEmpty()
      )
    }
    Function("clearPendingCallNote") {
      context().getSharedPreferences("nzila_pending_call_note", Context.MODE_PRIVATE).edit().clear().apply()
      null
    }

    Function("openPermissionSettings") {
      val context = appContext.reactContext
      if (context != null) {
        val intent = Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
          data = Uri.parse("package:${context.packageName}")
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
      }
      null
    }

    Function("openOverlaySettings") {
      val context = appContext.reactContext
      if (context != null) {
        val intent = Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION).apply {
          data = Uri.parse("package:${context.packageName}")
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
      }
      null
    }
  }

  private fun context(): Context = requireNotNull(appContext.reactContext)

  private fun startListener() {
    val context = context()
    NzilaCallService.onCallEvent = { event -> sendEvent("onCallEvent", event) }
    val serviceIntent = Intent(context, NzilaCallService::class.java)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(serviceIntent) else context.startService(serviceIntent)
    if (ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) return
  }

  private fun stopListener() {
    context().stopService(Intent(context(), NzilaCallService::class.java))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) callback?.let { telephonyManager?.unregisterTelephonyCallback(it) }
    @Suppress("DEPRECATION")
    phoneStateListener?.let { telephonyManager?.listen(it, android.telephony.PhoneStateListener.LISTEN_NONE) }
    callback = null
    phoneStateListener = null
  }

  private fun handleState(state: Int, incomingNumber: String? = null) {
    val eventState = when (state) {
      TelephonyManager.CALL_STATE_RINGING -> "incoming"
      TelephonyManager.CALL_STATE_OFFHOOK -> "active"
      else -> "idle"
    }

    val event = mapOf(
      "state" to eventState,
      "phone" to (incomingNumber ?: "")
    )

    if (eventState == "idle") {
      pendingCall = null
      return
    }

    pendingCall = event
    sendEvent("onCallEvent", event)

    if (eventState == "incoming" || eventState == "active") {
      showNotification(eventState, incomingNumber ?: "Unknown number")
    }
  }

  private fun showNotification(state: String, phone: String) {
    val context = context()
    val channelId = "nzila-active-call"
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(channelId, "Active call notes", NotificationManager.IMPORTANCE_HIGH)
      manager.createNotificationChannel(channel)
    }

    val activityIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
      action = Intent.ACTION_VIEW
      putExtra("nzila_call_state", state)
      putExtra("nzila_call_phone", phone)
      addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
    }

    val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE else PendingIntent.FLAG_UPDATE_CURRENT
    val pendingIntent = if (activityIntent != null) PendingIntent.getActivity(context, 1001, activityIntent, flags) else null

    val notification = NotificationCompat.Builder(context, channelId)
      .setSmallIcon(android.R.drawable.ic_menu_call)
      .setContentTitle("Add call note")
      .setContentText(if (phone.isBlank()) "Open Nzila during this call" else "Call with $phone")
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setCategory(NotificationCompat.CATEGORY_CALL)
      .setContentIntent(pendingIntent)
      .setAutoCancel(true)
      .build()

    manager.notify(1001, notification)
  }
}
