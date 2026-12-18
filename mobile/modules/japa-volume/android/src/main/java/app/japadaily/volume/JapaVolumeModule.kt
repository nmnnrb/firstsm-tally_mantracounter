package app.japadaily.volume

import android.app.Activity
import android.content.Context
import android.media.AudioManager
import android.view.KeyEvent
import android.view.accessibility.AccessibilityManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class JapaVolumeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("JapaVolume")
    Events("onCountKey")

    Function("setEnabled") { enabled: Boolean ->
      listener = if (enabled) this@JapaVolumeModule else null
    }

    OnStopObserving { release() }
    OnActivityEntersBackground { release() }
    OnDestroy { release() }
  }

  private fun release() {
    if (listener === this) listener = null
  }

  companion object {
    @Volatile private var listener: JapaVolumeModule? = null
    private val capturedKeys = mutableSetOf<Int>()

    @JvmStatic
    fun dispatch(activity: Activity, event: KeyEvent): Boolean {
      val key = event.keyCode
      if (key != KeyEvent.KEYCODE_VOLUME_UP && key != KeyEvent.KEYCODE_VOLUME_DOWN) return false
      if (event.action == KeyEvent.ACTION_UP) return capturedKeys.remove(key)
      if (event.action != KeyEvent.ACTION_DOWN) return false
      if (event.repeatCount > 0) return key in capturedKeys

      capturedKeys.remove(key)
      val module = listener ?: return false
      if (!activity.hasWindowFocus()) return false
      val accessibility = activity.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
      val audio = activity.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      if (accessibility.isTouchExplorationEnabled || audio.isMusicActive) return false

      capturedKeys.add(key)
      module.sendEvent("onCountKey", mapOf("delta" to if (key == KeyEvent.KEYCODE_VOLUME_UP) 1 else -1))
      return true
    }
  }
}
