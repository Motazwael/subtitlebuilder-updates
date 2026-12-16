// sbkeys — بيخلّي الأسهم و⌘Z يوصلوا لخانات النص بإضافة منشئ السبتايتل جوّا بريمير (ماك).
// بريمير 25.4+ بيبلع ←/→ و⌘Z من أي إضافة وبينفّذهم على التايم لاين، بس ⌃+حرف بيوصل للإضافة كامل.
// هالبرنامج بيشتغل بس وانت كاتب بخانة نص (الإضافة بتشغّله وبتسكّره)، وبيحوّل جوّا بريمير بس:
//   ←  → ⌃J      →  → ⌃L      (⇧ و⌥ بيضلّوا زي ما هم)
//   ⌘← → ⌃H      ⌘→ → ⌃K      (أول/آخر السطر)
//   ⌘Z → ⌃Z      ⌘⇧Z → ⌃⇧Z
// بيطلع لحاله لما تتسكّر الإضافة (stdin بيخلص).
// بناء: clang -O2 -arch arm64 -arch x86_64 -mmacosx-version-min=11.0 -framework ApplicationServices -o sbkeys sbkeys.c
#include <ApplicationServices/ApplicationServices.h>
#include <libproc.h>
#include <pthread.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

static CFMachPortRef tap;

static int isPremiere(pid_t pid) {
  static pid_t lastPid = -1; static int lastRes = 0;
  if (pid <= 0) return 0;
  if (pid == lastPid) return lastRes;
  char path[PROC_PIDPATHINFO_MAXSIZE] = {0};
  lastPid = pid;
  lastRes = proc_pidpath(pid, path, sizeof(path)) > 0 && strstr(path, "Premiere Pro") != NULL;
  return lastRes;
}

static CGEventRef cb(CGEventTapProxy proxy, CGEventType type, CGEventRef ev, void *ctx) {
  if (type == kCGEventTapDisabledByTimeout || type == kCGEventTapDisabledByUserInput) {
    CGEventTapEnable(tap, true);
    return ev;
  }
  if (type != kCGEventKeyDown && type != kCGEventKeyUp) return ev;
  pid_t pid = (pid_t)CGEventGetIntegerValueField(ev, kCGEventTargetUnixProcessID);
  if (!isPremiere(pid)) return ev;
  CGEventFlags f = CGEventGetFlags(ev);
  if (f & kCGEventFlagMaskControl) return ev;  // ⌃ أصلاً بيوصل
  int64_t k = CGEventGetIntegerValueField(ev, kCGKeyboardEventKeycode), nk = -1;
  int cmd = (f & kCGEventFlagMaskCommand) != 0;
  if (k == 123) nk = cmd ? 4 : 38;        // ← → ⌃H / ⌃J
  else if (k == 124) nk = cmd ? 40 : 37;  // → → ⌃K / ⌃L
  else if (k == 6 && cmd) nk = 6;         // ⌘Z → ⌃Z
  if (nk < 0) return ev;
  CGEventSetIntegerValueField(ev, kCGKeyboardEventKeycode, nk);
  CGEventSetFlags(ev, (f & (kCGEventFlagMaskShift | kCGEventFlagMaskAlternate)) | kCGEventFlagMaskControl);
  return ev;
}

static void *watchStdin(void *a) {
  char buf[256];
  while (read(0, buf, sizeof buf) > 0) {}
  _exit(0);
  return NULL;
}

int main(int argc, char **argv) {
  if (argc > 1 && strcmp(argv[1], "check") == 0) {
    printf(AXIsProcessTrusted() ? "OK\n" : "NOPERM\n");
    return 0;
  }
  if (!AXIsProcessTrusted()) {
    // بيطلّع نافذة النظام اللي بتطلب الإذن (مرة وحدة)
    const void *keys[] = { kAXTrustedCheckOptionPrompt }, *vals[] = { kCFBooleanTrue };
    CFDictionaryRef o = CFDictionaryCreate(NULL, keys, vals, 1, &kCFTypeDictionaryKeyCallBacks, &kCFTypeDictionaryValueCallBacks);
    AXIsProcessTrustedWithOptions(o);
    CFRelease(o);
  }
  CGEventMask m = CGEventMaskBit(kCGEventKeyDown) | CGEventMaskBit(kCGEventKeyUp);
  tap = CGEventTapCreate(kCGSessionEventTap, kCGHeadInsertEventTap, kCGEventTapOptionDefault, m, cb, NULL);
  if (!tap) { printf("NOPERM\n"); fflush(stdout); return 2; }
  pthread_t th; pthread_create(&th, NULL, watchStdin, NULL);
  CFRunLoopSourceRef src = CFMachPortCreateRunLoopSource(NULL, tap, 0);
  CFRunLoopAddSource(CFRunLoopGetCurrent(), src, kCFRunLoopCommonModes);
  CGEventTapEnable(tap, true);
  printf("READY\n"); fflush(stdout);
  CFRunLoopRun();
  return 0;
}
