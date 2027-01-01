package expo.modules.counterdnd

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DndAccessException : CodedException(
  code = "ERR_DND_ACCESS_NOT_GRANTED",
  message = "Do Not Disturb access is not granted for Counter",
  cause = null
)

class CounterDndModule : Module() {
  private var rememberedFilter: Int? = null

  private val notificationManager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  private val context: Context
    get() = appContext.reactContext ?: throw DndAccessException()

  override fun definition() = ModuleDefinition {
    Name("CounterDnd")

    Function("isAccessGranted") {
      notificationManager.isNotificationPolicyAccessGranted
    }

    AsyncFunction<Unit>("openAccessSettings") {
      val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(intent)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction<Unit>("suppress") {
      if (!notificationManager.isNotificationPolicyAccessGranted) {
        // No-op when access was revoked; JS guards every call with isAccessGranted().
        return@AsyncFunction
      }
      if (rememberedFilter != null) {
        return@AsyncFunction
      }
      rememberedFilter = notificationManager.currentInterruptionFilter
      notificationManager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_NONE)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction<Unit>("restore") {
      val filter = rememberedFilter ?: return@AsyncFunction
      rememberedFilter = null
      if (notificationManager.isNotificationPolicyAccessGranted) {
        notificationManager.setInterruptionFilter(filter)
      }
    }.runOnQueue(Queues.MAIN)
  }
}
