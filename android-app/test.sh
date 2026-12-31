set -e
A=com.newtabinc.app
shot() { sleep ${2:-25}; adb exec-out screencap -p > shots/$1.png; echo "$1 $(adb shell dumpsys activity activities | grep -m1 topResumedActivity)" | tee -a shots/log.txt; }
adb shell settings put global hide_error_dialogs 1; sleep 30
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS || true
adb install x/com.newtabinc.app.apk
adb shell am start -W -n $A/.MainActivity; shot 1-home 40
adb shell "am start -W -n $A/.MainActivity -d 'https://newtabinc.com/play.html?g=lemon-adventure'"; shot 2-game
adb shell input tap 539 937; shot 2b-playing 20
adb shell input keyevent BACK; shot 3-back 8
adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell "am start -W -n $A/.MainActivity -d 'https://newtabinc.com/?offline-test'"; shot 4-offline 8
adb shell svc wifi enable; adb shell svc data enable; shot 5-online-again 25
adb shell input tap 540 1700; shot 6-after-tap 5
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime" | tee -a shots/log.txt || true
