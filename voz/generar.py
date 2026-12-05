"""Genera narraciones con la voz de AROVIA (Qwen3-TTS 1.7B Base, clonada de perfil/principal.wav).
Lee cada voz/pedidos/*.json sin resultado y escribe voz/resultados/<id>/<linea>.wav."""
import json, sys, time
from pathlib import Path
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

BASE = Path(__file__).parent
MODELO = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"  # mismo modelo que usa AROVIA en el Mac

pendientes = []
for p in sorted((BASE / "pedidos").glob("*.json")):
    ped = json.loads(p.read_text(encoding="utf-8"))
    out = BASE / "resultados" / ped["id"]
    faltan = [l for l in ped["lineas"] if not (out / f"{l['id']}.wav").exists()]
    if faltan:
        pendientes.append((ped, out, faltan))
if not pendientes:
    print("Nada pendiente"); sys.exit(0)

torch.set_num_threads(4)
m = Qwen3TTSModel.from_pretrained(MODELO, device_map="cpu", dtype=torch.float32)
prompt = m.create_voice_clone_prompt(
    ref_audio=str(BASE / "perfil/principal.wav"),
    ref_text=(BASE / "perfil/principal.txt").read_text(encoding="utf-8").strip())
for ped, out, faltan in pendientes:
    out.mkdir(parents=True, exist_ok=True)
    informe = []
    for l in faltan:
        t = time.time()
        wavs, sr = m.generate_voice_clone(text=l["texto"], language="Spanish", voice_clone_prompt=prompt)
        sf.write(out / f"{l['id']}.wav", wavs[0], sr)
        informe.append({"id": l["id"], "segundos": round(time.time() - t, 1), "duracion": round(len(wavs[0]) / sr, 2)})
        print(informe[-1], flush=True)
    (out / "informe.json").write_text(json.dumps(informe, ensure_ascii=False, indent=2), encoding="utf-8")
