const { withMainActivity } = require('expo/config-plugins');

module.exports = (config) => withMainActivity(config, (config) => {
  const activity = config.modResults;
  if (activity.language !== 'kt') throw new Error('Japa volume keys require a Kotlin MainActivity.');
  const dispatcher = 'app.japadaily.volume.JapaVolumeModule.dispatch';
  if (activity.contents.includes(dispatcher)) return config;
  const marker = 'class MainActivity : ReactActivity() {';
  if (!activity.contents.includes(marker)) throw new Error('Could not find the MainActivity class for Japa volume keys.');
  activity.contents = activity.contents.replace(marker, `${marker}
  override fun dispatchKeyEvent(event: android.view.KeyEvent): Boolean {
    if (${dispatcher}(this, event)) return true
    return super.dispatchKeyEvent(event)
  }
`);
  return config;
});
