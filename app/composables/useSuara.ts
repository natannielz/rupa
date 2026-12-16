// The Web Speech recognition types are not in TypeScript's DOM library.
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { resultIndex: number, results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

const MASALAH: Record<string, string> = {
  'not-allowed': 'Mikrofon belum diizinkan. Izinkan lewat ikon di bilah alamat browser, atau ketik saja ceritamu.',
  'service-not-allowed': 'Browser ini tidak mengizinkan pengenal suara. Ketik saja ceritamu.',
  'audio-capture': 'Mikrofon tidak ditemukan. Sambungkan mikrofon, atau ketik saja ceritamu.',
  'network': 'Pengenal suara butuh internet dan sedang tidak tersambung. Coba lagi, atau ketik saja ceritamu.',
  'language-not-supported': 'Pengenal suara di browser ini belum bisa bahasa Indonesia. Ketik saja ceritamu.',
}

/** Browser speech in Indonesian: hears through SpeechRecognition, reads aloud through speechSynthesis. */
export function useSuara(terdengar: (kalimat: string) => void) {
  const bisaDengar = ref<boolean | null>(null)
  const mendengar = ref(false)
  const sementara = ref('')
  const masalah = ref('')
  const suaraId = shallowRef<SpeechSynthesisVoice>()
  const membaca = ref(false)

  let rec: Recognition | undefined
  let mau = false
  let tutup: (() => void) | undefined

  function dengar() {
    const w = window as unknown as Record<string, (new () => Recognition) | undefined>
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Ctor || mendengar.value) return
    diam()
    masalah.value = ''
    rec = new Ctor()
    rec.lang = 'id-ID'
    rec.interimResults = true
    // Chrome on Android repeats earlier sentences in continuous mode; there it restarts per sentence instead.
    rec.continuous = !/Android/i.test(navigator.userAgent)
    rec.onresult = (e) => {
      let belum = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]!
        if (r.isFinal) terdengar(r[0]!.transcript.trim())
        else belum += r[0]!.transcript
      }
      sementara.value = belum
    }
    rec.onerror = ({ error }) => {
      // Silence is normal while someone is thinking.
      if (error === 'no-speech' || error === 'aborted') return
      mau = false
      masalah.value = MASALAH[error] ?? 'Pengenal suara berhenti. Coba lagi, atau ketik saja ceritamu.'
    }
    // Browsers end a session after a pause; keep going until the person says they are done.
    rec.onend = () => {
      sementara.value = ''
      if (mau) {
        try { return rec!.start() }
        catch { masalah.value = 'Pengenal suara berhenti. Coba lagi, atau ketik saja ceritamu.' }
      }
      mau = mendengar.value = false
      tutup?.()
    }
    mau = mendengar.value = true
    rec.start()
  }

  /** Resolves once the last sentence has been delivered. */
  function berhenti() {
    if (!mendengar.value) return Promise.resolve()
    mau = false
    return new Promise<void>((done) => {
      tutup = done
      rec!.stop()
    })
  }

  function cariSuara() {
    suaraId.value = speechSynthesis.getVoices().find(v => /^(id|in)\b/i.test(v.lang))
  }

  function baca(teks: string) {
    if (!suaraId.value) return
    speechSynthesis.cancel()
    // One utterance per sentence: Chrome cuts long ones off after about fifteen seconds.
    const kalimat = teks.match(/[^.!?\n]+[.!?]*/g)?.map(k => k.trim()).filter(Boolean) ?? []
    kalimat.forEach((k, i) => {
      const u = new SpeechSynthesisUtterance(k)
      u.lang = 'id-ID'
      u.voice = suaraId.value!
      if (i === kalimat.length - 1) u.onend = () => { membaca.value = false }
      u.onerror = () => { membaca.value = false }
      speechSynthesis.speak(u)
    })
    membaca.value = kalimat.length > 0
  }

  function diam() {
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    membaca.value = false
  }

  onMounted(() => {
    bisaDengar.value = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
    if (!('speechSynthesis' in window)) return
    cariSuara()
    // Chrome fills the list later.
    speechSynthesis.addEventListener('voiceschanged', cariSuara)
  })
  onBeforeUnmount(() => {
    mau = false
    rec?.abort()
    diam()
    if ('speechSynthesis' in window) speechSynthesis.removeEventListener('voiceschanged', cariSuara)
  })

  return { bisaDengar, mendengar, sementara, masalah, suaraId, membaca, dengar, berhenti, baca, diam }
}
