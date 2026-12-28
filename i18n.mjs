export const SUPPORTED_LOCALES = Object.freeze([
  'en',
  'zh-CN',
  'es',
  'ja',
  'ko',
  'pt-BR',
  'de',
  'fr',
  'ru'
])

export const MESSAGES = Object.freeze({
  en: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'Disk',
    netLabel: 'Net',
    cpuTooltipOne: 'CPU usage: {percent}% across {cores} core',
    cpuTooltip: 'CPU usage: {percent}% across {cores} cores',
    commitTooltip: 'Committed memory {percent}%',
    ramTooltip: 'RAM usage: {used} of {total}',
    diskTooltip: 'Disk {disk}: {used} used of {total}, {free} free',
    netTooltipInitial: 'Network: download and upload',
    netTooltip: 'Network: {down}B/s down, {up}B/s up'
  }),
  'zh-CN': Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: '内存',
    diskLabel: '磁盘',
    netLabel: '网络',
    cpuTooltipOne: 'CPU 使用率：{percent}%（{cores} 个核心）',
    cpuTooltip: 'CPU 使用率：{percent}%（{cores} 个核心）',
    commitTooltip: '已提交内存 {percent}%',
    ramTooltip: '内存使用：{used} / {total}',
    diskTooltip: '磁盘 {disk}：已用 {used} / {total}，可用 {free}',
    netTooltipInitial: '网络：下载和上传速度',
    netTooltip: '网络：下载 {down}B/s，上传 {up}B/s'
  }),
  es: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'Disco',
    netLabel: 'Red',
    cpuTooltipOne: 'Uso de CPU: {percent}% en {cores} núcleo',
    cpuTooltip: 'Uso de CPU: {percent}% en {cores} núcleos',
    commitTooltip: 'Memoria comprometida {percent}%',
    ramTooltip: 'Uso de RAM: {used} de {total}',
    diskTooltip: 'Disco {disk}: {used} usados de {total}, {free} libres',
    netTooltipInitial: 'Red: descarga y subida',
    netTooltip: 'Red: {down}B/s bajada, {up}B/s subida'
  }),
  ja: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'ディスク',
    netLabel: 'ネット',
    cpuTooltipOne: 'CPU 使用率: {percent}%（{cores} コア）',
    cpuTooltip: 'CPU 使用率: {percent}%（{cores} コア）',
    commitTooltip: 'コミット済みメモリ {percent}%',
    ramTooltip: 'RAM 使用量: {used} / {total}',
    diskTooltip: 'ディスク {disk}: {used} / {total} 使用中、空き {free}',
    netTooltipInitial: 'ネットワーク: ダウンロードとアップロード',
    netTooltip: 'ネットワーク: 下り {down}B/s、上り {up}B/s'
  }),
  ko: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: '디스크',
    netLabel: '네트워크',
    cpuTooltipOne: 'CPU 사용률: {percent}% ({cores}코어)',
    cpuTooltip: 'CPU 사용률: {percent}% ({cores}코어)',
    commitTooltip: '커밋된 메모리 {percent}%',
    ramTooltip: 'RAM 사용량: {used} / {total}',
    diskTooltip: '디스크 {disk}: {total} 중 {used} 사용, {free} 여유',
    netTooltipInitial: '네트워크: 다운로드 및 업로드',
    netTooltip: '네트워크: 다운로드 {down}B/s, 업로드 {up}B/s'
  }),
  'pt-BR': Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'Disco',
    netLabel: 'Rede',
    cpuTooltipOne: 'Uso de CPU: {percent}% em {cores} núcleo',
    cpuTooltip: 'Uso de CPU: {percent}% em {cores} núcleos',
    commitTooltip: 'Memória comprometida {percent}%',
    ramTooltip: 'Uso de RAM: {used} de {total}',
    diskTooltip: 'Disco {disk}: {used} usados de {total}, {free} livres',
    netTooltipInitial: 'Rede: download e upload',
    netTooltip: 'Rede: {down}B/s download, {up}B/s upload'
  }),
  de: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'Festplatte',
    netLabel: 'Netz',
    cpuTooltipOne: 'CPU-Auslastung: {percent}% auf {cores} Kern',
    cpuTooltip: 'CPU-Auslastung: {percent}% auf {cores} Kernen',
    commitTooltip: 'Zugesicherter Speicher {percent}%',
    ramTooltip: 'RAM-Nutzung: {used} von {total}',
    diskTooltip: 'Festplatte {disk}: {used} von {total} belegt, {free} frei',
    netTooltipInitial: 'Netzwerk: Download und Upload',
    netTooltip: 'Netzwerk: {down}B/s Download, {up}B/s Upload'
  }),
  fr: Object.freeze({
    cpuLabel: 'CPU',
    ramLabel: 'RAM',
    diskLabel: 'Disque',
    netLabel: 'Réseau',
    cpuTooltipOne: 'Utilisation CPU : {percent}% sur {cores} cœur',
    cpuTooltip: 'Utilisation CPU : {percent}% sur {cores} cœurs',
    commitTooltip: 'Mémoire engagée {percent}%',
    ramTooltip: 'Utilisation RAM : {used} sur {total}',
    diskTooltip: 'Disque {disk} : {used} utilisés sur {total}, {free} libres',
    netTooltipInitial: 'Réseau : téléchargement et envoi',
    netTooltip: 'Réseau : {down}B/s descendant, {up}B/s montant'
  }),
  ru: Object.freeze({
    cpuLabel: 'ЦП',
    ramLabel: 'ОЗУ',
    diskLabel: 'Диск',
    netLabel: 'Сеть',
    cpuTooltipOne: 'Загрузка ЦП: {percent}% ({cores} ядро)',
    cpuTooltip: 'Загрузка ЦП: {percent}% (ядер: {cores})',
    commitTooltip: 'Выделенная память {percent}%',
    ramTooltip: 'Использование ОЗУ: {used} из {total}',
    diskTooltip: 'Диск {disk}: занято {used} из {total}, свободно {free}',
    netTooltipInitial: 'Сеть: загрузка и отправка',
    netTooltip: 'Сеть: приём {down}B/s, отдача {up}B/s'
  })
})

function matchLocale(raw) {
  if (typeof raw !== 'string') return null
  const cleaned = raw.trim().split(/[.@]/)[0].replace(/_/g, '-').toLowerCase()
  if (!cleaned || cleaned === 'c' || cleaned === 'posix' || cleaned === 'auto') return null

  const exact = SUPPORTED_LOCALES.find((loc) => loc.toLowerCase() === cleaned)
  if (exact) return exact

  const lang = cleaned.split('-')[0]
  if (lang === 'zh') return 'zh-CN'
  if (lang === 'pt') return 'pt-BR'
  const byLang = SUPPORTED_LOCALES.find((loc) => loc.toLowerCase() === lang)
  return byLang ?? null
}

function detectSystemLocale() {
  const candidates = []
  try {
    candidates.push(Intl.DateTimeFormat().resolvedOptions().locale)
  } catch {
    // Ignore Intl errors and fall back to environment variables.
  }
  if (typeof process !== 'undefined' && process.env) {
    candidates.push(process.env.LC_ALL, process.env.LANG)
  }
  for (const candidate of candidates) {
    const matched = matchLocale(candidate)
    if (matched) return matched
  }
  return 'en'
}

export function resolveLocale(setting) {
  if (typeof setting === 'string' && setting.trim().toLowerCase() !== 'auto') {
    const matched = matchLocale(setting)
    if (matched) return matched
  }
  return detectSystemLocale()
}

export function t(locale, key, vars = {}) {
  const table = MESSAGES[locale] ?? MESSAGES[resolveLocale(locale)] ?? MESSAGES.en
  const template = table[key] ?? MESSAGES.en[key] ?? key
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  )
}
