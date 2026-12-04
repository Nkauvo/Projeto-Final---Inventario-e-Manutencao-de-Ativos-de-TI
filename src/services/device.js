import { Capacitor } from '@capacitor/core'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { LocalNotifications } from '@capacitor/local-notifications'

export const isNative = () => Capacitor.isNativePlatform()
export const MSG_NATIVO = 'Este recurso só funciona no aplicativo Android instalado (APK). Instale o APK e tente novamente.'

export async function tirarFoto() {
  if (!isNative()) throw new Error('A câmera nativa não está disponível no navegador. ' + MSG_NATIVO)
  const perm = await Camera.requestPermissions({ permissions: ['camera'] })
  if (perm.camera === 'denied') throw new Error('Permissão da câmera negada. Libere nas configurações do Android.')
  const photo = await Camera.getPhoto({
    quality: 75,
    width: 1280,
    correctOrientation: true,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
  })
  const blob = await (await fetch(photo.dataUrl)).blob()
  return { dataUrl: photo.dataUrl, blob }
}

export async function obterLocalizacao() {
  if (isNative()) {
    const perm = await Geolocation.requestPermissions()
    if (perm.location === 'denied') throw new Error('Permissão de localização negada. Libere nas configurações do Android.')
  }
  const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 })
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude, precisao: pos.coords.accuracy }
}

export async function pedirPermissaoNotificacao() {
  if (!isNative()) return false
  let p = await LocalNotifications.checkPermissions()
  if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
  return p.display === 'granted'
}

export async function notificarNovoChamado(laboratorio) {
  if (!isNative()) throw new Error('Notificações nativas não estão disponíveis no navegador. ' + MSG_NATIVO)
  if (!(await pedirPermissaoNotificacao())) throw new Error('Permissão de notificações negada.')
  await LocalNotifications.schedule({
    notifications: [
      {
        id: Math.floor(Date.now() / 1000) % 2147483647,
        title: 'Novo chamado técnico!',
        body: `Um equipamento com defeito foi registrado para manutenção no laboratório ${laboratorio}.`,
        schedule: { at: new Date(Date.now() + 500) },
      },
    ],
  })
}

export function urlMapa(lat, lng, nome = 'Equipamento') {
  return isNative()
    ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(nome)})`
    : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}
