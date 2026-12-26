import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { initAudio, setSoundRole } from './audio'
import { isTvLocation, roomCodeFromPath } from './fx/route'
import TvFxLayer from './fx/TvFxLayer'
import CameoOverlay from './scare/CameoOverlay'
import ScareOverlay from './scare/ScareOverlay'
import { AudioUnlockPrompt, PhoneSoundButton } from './ui/SoundControls'
import ViradaBackdrop from '../virada/ViradaBackdrop'
import ViradaStage from '../virada/ViradaStage'
import { fireworksPlace, showsMoon } from '../virada/ambientFireworks'
import './ui/fonts'

/**
 * Camada global do app (som, efeitos da TV e cenário), montada uma vez no App
 * (dentro do BrowserRouter). Nasceu na Noite do Terror; na Virada 2027 o
 * cenário é a praia do réveillon:
 *
 * - cenário: atrás do conteúdo (céu, lua, cidade, mar, areia, luzinhas) e por
 *   cima dele só a vinheta — sem clique;
 * - fogos e contagem da meia-noite (`ViradaStage`): fogos ao fundo de tempos
 *   em tempos e, na TV, a tomada de 10 a 1 em qualquer tela;
 * - palco dos sustos (acima de tudo) e o das visitas (pequenas, nos cantos e
 *   no fundo);
 * - na TV: efeitos da sala (visita do host, música), o controle discreto do
 *   canto e o aviso "clique para soltar o som";
 * - no celular: o botãozinho flutuante de som (nasce mudo).
 */
export default function HalloweenLayer() {
  const location = useLocation()
  const tv = isTvLocation(location.pathname, location.search)
  const code = roomCodeFromPath(location.pathname)

  useEffect(() => {
    setSoundRole(tv ? 'tv' : 'phone')
  }, [tv])

  useEffect(() => initAudio(), [])

  const intensity = tv ? 'tv' : 'phone'
  return (
    <>
      <ViradaBackdrop intensity={intensity} layer="back" zIndex={0} moon={showsMoon(location.pathname, tv)} />
      <ViradaBackdrop intensity={intensity} layer="front" zIndex={40} />
      <ViradaStage tv={tv} place={fireworksPlace(location.pathname, tv)} />
      <ScareOverlay />
      <CameoOverlay />
      {tv && code && <TvFxLayer key={code} code={code} />}
      {tv && <AudioUnlockPrompt />}
      {!tv && <PhoneSoundButton />}
    </>
  )
}
