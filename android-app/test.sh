set -e
A=com.newtabinc.app
shot() { sleep ${2:-25}; adb exec-out screencap -p > shots/$1.png; echo "$1 $(adb shell dumpsys activity activities | grep -m1 topResumedActivity)" | tee -a shots/log.txt; }
adb install x/com.newtabinc.app.apk
adb shell am start -W -n $A/.MainActivity; shot 1-home 40
adb shell "am start -W -n $A/.MainActivity -d 'https://newtabinc.com/play.html?g=lemon-adventure'"; shot 2-game
adb shell input keyevent BACK; shot 3-back 8
adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell "am start -W -n $A/.MainActivity -d 'https://newtabinc.com/?offline-test'"; shot 4-offline 8
adb shell svc wifi enable; adb shell svc data enable; shot 5-online-again 25
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime" | tee -a shots/log.txt || true
