/** True in a normal Safari tab on iPhone/iPad, false once the app is opened from the Home Screen. */
export function isIosSafariTab(): boolean {
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const installed = window.matchMedia("(display-mode: standalone)").matches;
  return isIos && !installed;
}
