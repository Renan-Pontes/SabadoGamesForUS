"""Grava as falas da TV com o Qwen3-TTS local e atualiza o voiceManifest.json.

Passo a passo (na pasta frontend):

  1. GRAVAR_VOZ=C:/caminho/falas.json npx vitest run src/virada/voice.test.ts
  2. C:/ComfyModels/tts/venv/Scripts/python.exe scripts/gravar-voz.py C:/caminho/falas.json amostra.wav "texto falado na amostra"

Só grava o que falta (a chave da fala é o nome do mp3), então dá para parar
e continuar. Fala que saiu ruim: apague o mp3 e rode de novo. Com --limpar,
apaga os mp3 de falas que não existem mais.

A fala gravada precisa caber no tempo esperado para o texto; o modelo às
vezes emenda um chiado ou engole palavras. Fora da faixa, tenta de novo (até
4 vezes) e fica com a tentativa mais próxima.
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("HF_HOME", "C:/ComfyModels/tts/hf")
os.environ.setdefault("HF_HUB_OFFLINE", "1")

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "voz"
MANIFESTO = RAIZ / "src" / "virada" / "voiceManifest.json"
MODELO = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
LOTE = 6
TENTATIVAS = 4

# Tira o silêncio das pontas, nivela o volume e deixa um respiro no fim.
FILTRO = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,"
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
    "loudnorm=I=-16:TP=-1.5:LRA=11"
)


def faixa(texto):
    """Duração plausível (mínima, máxima) em segundos para o texto."""
    letras = len(texto)
    return max(0.25, letras / 26), 1.6 + letras / 9.5


def duracao(arquivo):
    saida = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(arquivo)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(saida)


def converter(wav, mp3):
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-af", FILTRO, "-ar", "24000", "-ac", "1", "-b:a", "48k", str(mp3)],
        check=True,
    )
    return duracao(mp3)


def salvar_manifesto(falas):
    chaves = {fala["key"] for fala in falas}
    manifesto = {}
    for mp3 in sorted(SAIDA.glob("*.mp3")):
        if mp3.stem in chaves:
            manifesto[mp3.stem] = round(duracao(mp3), 2)
    MANIFESTO.write_text(json.dumps(manifesto, indent=1) + "\n", encoding="utf-8", newline="\n")
    return manifesto


def main():
    argumentos = [a for a in sys.argv[1:] if not a.startswith("--")]
    falas = json.loads(Path(argumentos[0]).read_text(encoding="utf-8"))
    amostra, texto_amostra = argumentos[1], argumentos[2]
    SAIDA.mkdir(parents=True, exist_ok=True)

    if "--limpar" in sys.argv:
        chaves = {fala["key"] for fala in falas}
        for mp3 in SAIDA.glob("*.mp3"):
            if mp3.stem not in chaves:
                mp3.unlink()

    faltam = [fala for fala in falas if not (SAIDA / f"{fala['key']}.mp3").exists()]
    print(f"{len(falas)} falas, {len(faltam)} para gravar", flush=True)
    if faltam:
        gravar(faltam, amostra, texto_amostra)
    print(f"manifesto: {len(salvar_manifesto(falas))} falas", flush=True)


def gravar(faltam, amostra, texto_amostra):
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    modelo = Qwen3TTSModel.from_pretrained(MODELO, device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
    voz = modelo.create_voice_clone_prompt(ref_audio=amostra, ref_text=texto_amostra, x_vector_only_mode=False)
    faltam = sorted(faltam, key=lambda fala: len(fala["text"]))
    melhores = {}  # chave → (distância da faixa, mp3 provisório)

    with tempfile.TemporaryDirectory() as pasta:
        pasta = Path(pasta)
        for tentativa in range(TENTATIVAS):
            pendentes = [f for f in faltam if melhores.get(f["key"], (1, None))[0] > 0]
            for inicio in range(0, len(pendentes), LOTE):
                lote = pendentes[inicio:inicio + LOTE]
                audios, taxa = modelo.generate_voice_clone(
                    text=[f["text"] for f in lote], language=["Portuguese"] * len(lote), voice_clone_prompt=voz,
                )
                for fala, audio in zip(lote, audios):
                    wav = pasta / f"{fala['key']}.wav"
                    mp3 = pasta / f"{fala['key']}-{tentativa}.mp3"
                    sf.write(wav, audio, taxa)
                    segundos = converter(wav, mp3)
                    minimo, maximo = faixa(fala["text"])
                    distancia = max(0, minimo - segundos, segundos - maximo)
                    if fala["key"] not in melhores or distancia < melhores[fala["key"]][0]:
                        melhores[fala["key"]] = (distancia, mp3)
                        (SAIDA / f"{fala['key']}.mp3").write_bytes(mp3.read_bytes())
                print(f"tentativa {tentativa + 1}: {min(inicio + LOTE, len(pendentes))}/{len(pendentes)}", flush=True)

    for fala in faltam:
        if melhores[fala["key"]][0] > 0:
            print(f"CONFERIR ({fala['from']}): {fala['key']} {fala['text']}", flush=True)


if __name__ == "__main__":
    main()
