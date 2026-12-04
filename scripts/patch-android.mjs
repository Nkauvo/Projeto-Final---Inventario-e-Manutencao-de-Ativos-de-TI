// Garante as permissões nativas no AndroidManifest (idempotente).
import fs from 'node:fs'
const p = 'android/app/src/main/AndroidManifest.xml'
if (!fs.existsSync(p)) { console.error('AndroidManifest não encontrado. Rode "npx cap add android".'); process.exit(1) }
let x = fs.readFileSync(p, 'utf8')
const perms = [
  'android.permission.INTERNET',
  'android.permission.CAMERA',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.POST_NOTIFICATIONS',
]
for (const n of perms) {
  if (!x.includes(`"${n}"`)) x = x.replace('</manifest>', `    <uses-permission android:name="${n}" />\n</manifest>`)
}
if (!x.includes('android.hardware.camera')) {
  x = x.replace('</manifest>', '    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>')
}
fs.writeFileSync(p, x)
console.log('Permissões Android aplicadas.')
