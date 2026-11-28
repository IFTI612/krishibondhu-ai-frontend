import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Lightbulb, Sparkles } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { AIBadge } from '../../components/Badge'
import ImageUpload from '../../components/ImageUpload'
import { Skeleton } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import ScanPreview from '../../components/disease/ScanPreview'
import DiseaseResult from '../../components/disease/DiseaseResult'
import LowConfidenceCard from '../../components/disease/LowConfidenceCard'
import ScanHistory from '../../components/disease/ScanHistory'
import { detectDisease, saveScan } from '../../api/disease'
import { makeSampleFile, makeThumbnail } from '../../lib/image'

// File names drive the mock result (see api/disease.js), so the three samples are repeatable.
const SAMPLES = [
  { name: 'sample-tomato-late-blight.png', emoji: '🍅', color: '#3f6212', label: 'scan.sampleTomato' },
  { name: 'sample-rice-blast.png', emoji: '🌾', color: '#a16207', label: 'scan.sampleRice' },
  { name: 'sample-healthy-leaf.png', emoji: '🌿', color: '#15803d', label: 'scan.sampleHealthy' },
]

export default function DiseaseDetection() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [file, setFile] = useState(null)
  const [saved, setSaved] = useState(false)

  const detect = useMutation({ mutationFn: detectDisease, onError: () => toast.error(t('scan.failed')) })
  const save = useMutation({
    mutationFn: async ({ result, photo }) => saveScan(result, await makeThumbnail(photo)),
    onSuccess: () => {
      setSaved(true)
      toast.success(t('scan.saveToast'))
      queryClient.invalidateQueries({ queryKey: ['scans'] })
    },
  })

  const choose = (f) => { setFile(f); setSaved(false); detect.reset() }
  const reset = () => choose(null)
  const useSample = async ({ name, emoji, color }) => choose(await makeSampleFile(name, emoji, color))
  const result = detect.data

  return (
    <div className="space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('scan.title')}</h1>
          <AIBadge />
        </div>
        <p className="mt-1 text-slate-600">{t('scan.subtitle')}</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Card className="space-y-4 lg:col-span-2">
          {file ? (
            <>
              <ScanPreview file={file} scanning={detect.isPending} />
              {!result && (
                <Button size="lg" icon={Sparkles} loading={detect.isPending} onClick={() => detect.mutate(file)} className="w-full">
                  {detect.isPending ? t('scan.analyzing') : t('scan.analyze')}
                </Button>
              )}
              {!detect.isPending && <Button variant="ghost" onClick={reset} className="w-full">{t('upload.remove')}</Button>}
            </>
          ) : (
            <>
              <ImageUpload value={null} onChange={choose} camera />
              <div>
                <p className="mb-2 text-sm font-medium text-slate-600">{t('scan.trySample')}</p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLES.map((s) => (
                    <Button key={s.name} variant="outline" onClick={() => useSample(s)}>
                      <span aria-hidden>{s.emoji}</span>{t(s.label)}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}
        </Card>

        <div className="lg:col-span-3">
          {detect.isPending ? (
            <Card className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-6" /><Skeleton className="h-24" /><Skeleton className="h-24" /></Card>
          ) : result ? (
            result.lowConfidence
              ? <LowConfidenceCard result={result} onReset={reset} />
              : <DiseaseResult result={result} onSave={() => save.mutate({ result, photo: file })} saving={save.isPending} saved={saved} onReset={reset} />
          ) : (
            <Card className="space-y-3 bg-brand-50/60">
              <h2 className="flex items-center gap-2 font-bold text-slate-900"><Lightbulb className="h-5 w-5 text-accent-600" aria-hidden />{t('scan.tipsTitle')}</h2>
              <ul className="list-disc space-y-1.5 ps-5 text-sm text-slate-700">
                {['tip1', 'tip2', 'tip3'].map((k) => <li key={k}>{t(`scan.${k}`)}</li>)}
              </ul>
              <p className="pt-2 text-sm text-slate-500">{t('scan.waiting')}</p>
            </Card>
          )}
        </div>
      </div>

      <ScanHistory />
    </div>
  )
}
