#!/usr/bin/env python3
"""Render Room 706's five cues offline. Pre-rendered WAVs ship with the game.

For regeneration, install numpy and sherpa-onnx in a Python environment.
Download tokens.txt, lexicon.txt and vits-aishell3.onnx from the Apache-2.0
model at https://huggingface.co/csukuangfj/vits-zh-aishell3 into a local
directory, then run python3 scripts/mix-audio.py /path/to/that/directory.
Only the dialogue uses the model. All other sound is synthesized below.
"""
from pathlib import Path
import argparse
import sherpa_onnx
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/assets/audio"
SR = 22050
rng = np.random.default_rng(706)
TAU = 2 * np.pi

def tick(sec):
    return round(sec * SR)

def axis(sec):
    return np.arange(tick(sec)) / SR

def db(value):
    return 20 * np.log10(max(float(value), 1.e-10))

def rms(audio):
    return float(np.sqrt(np.mean(np.square(audio))))

def level(audio, amplitude):
    return audio * (amplitude / max(rms(audio), 1e-10))

def mix(target, start, audio):
    i = tick(start)
    size = min(len(target)-i, len(audio))
    if size>0:
        target[i:i+size] += audio[:size]

def band(x, lo, hi):
    # Smooth 12 dB / octave high pass and 24 dB / octave low pass.
    n = len(x) + 128
    f = np.maximum(np.fft.rfftfreq(n, 1/SR), 1.)
    h = 1 / np.sqrt((1 + (lo/f)**4) * (1 + (f/hi)**8))
    return np.fft.irfft(np.fft.rfft(x,n) * h,n)[:len(x)]

def air(t, lo, hi):
    return level(band(rng.normal(size=len(t)),lo,hi),1.)

def taper(x, fade_in, fade_out):
    a,b = tick(fade_in), tick(fade_out)
    y = x.copy()
    y[:a] *= np.linspace(0,1,a)
    y[-b:] *= np.linspace(1,0,b)
    return y

def soften(x, duration, amount):
    # Sparse first reflections followed by a short diffuse room tail.
    t = axis(duration)
    ir = air(t,180,2300)*np.exp(-6.8*t/duration)
    ir[:tick(.021)] = 0
    ir *= .63 / np.linalg.norm(ir)
    for at,gain in [(0.006,.48),(.013,-.37),(.017,.29),(.029,.23),(.047,-.21)]:
        ir[tick(at)] += gain
    ir *= amount
    ir[0] += 1
    n = 1 << (len(x) + len(ir) - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)
    return y[:len(x)+len(ir)-1]

def load_tts(path):
    voices = sherpa_onnx.OfflineTtsVitsModelConfig(
        model=str(path/'vits-aishell3.onnx'),
        lexicon=str(path/'lexicon.txt'),
        tokens=str(path/'tokens.txt'),
        noise_scale=.4, noise_scale_w=.42)
    config = sherpa_onnx.OfflineTtsModelConfig(vits=voices, num_threads=2)
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=config))

def render_speech(tts, text, speaker, speed):
    fragment = tts.generate(text, sid=speaker, speed=speed)
    x = np.asarray(fragment.samples, dtype=float)
    indices = np.flatnonzero(abs(x)>.003)
    if len(indices)<250:
        raise RuntimeError('Empty synthesized line: '+text)
    x = x[max(0,indices[0]-64):indices[-1]+100]
    return taper(stretch(x, SR/fragment.sample_rate), .003, .01)

def stretch(x,factor):
    return np.interp(np.arange(round(len(x)*factor))/factor, np.arange(len(x)), x)

def room(seconds, start):
    t = axis(seconds)
    # Remote traffic, low HVAC hum, a passing engine and very soft microphone hiss.
    y = air(t,100,470)*.005 + air(t,1400,4200)*.0012
    y += (np.sin(TAU*t*100)+.22*np.sin(TAU*t*301))*.0016
    for at,pace,pitch in [(start,1.28,155),(start+7.1,1.78,130)]:
        env = 1 / (1+((t-at)/pace)**2)
        phase = TAU*np.cumsum(pitch-15*np.tanh((t-at)*1.45))/SR
        engine = (.50*np.sin(phase)+.26*np.sin(2*phase)+.13*np.sin(4*phase))
        y += env*(.011*air(t,210,970)+.006*engine+.002*air(t,760,2440))
    return y

def cloth(y, at, length, gain):
    t = axis(length)
    ripple = np.interp(t,np.arange(0,length+.018,.018),rng.uniform(.4,1, int(np.ceil(length/.018))+1))
    brush = air(t,500,5600)*.38+air(t,175,900)
    mix(y,at,gain*brush*ripple*np.sin(np.pi*t/length)**1.65)

def latch(freq, release, metallic=False):
    t = axis(.125)
    edge = air(t,1250,7200)*np.exp(-t/.0026)
    body = (np.sin(TAU*freq*t)+.57*np.sin(TAU*freq*1.72*t))*np.exp(-t/release)
    if metallic:
        body += .35*np.sin(TAU*freq*3.6*t)*np.exp(-t/.018)
    return taper(edge+body*.86,.00025,.01)

def room_clip(tts):
    y = room(12,1.2)
    cloth(y,2.65,.39,.011)
    cloth(y,5.62,.59,.012)
    mix(y,6.88,.016*latch(435,.021))
    raw = stretch(render_speech(tts,'他今天还回来吗？',9,1.02),1.115)
    # A subdued, lightly aspirated voice behind the partition.
    env = np.convolve(abs(raw),np.ones(310)/310,mode='same')
    whisper = raw + .26*env*air(raw,950,4200)
    signal = level(band(whisper,245,2950),.047)
    mix(y,3.38,soften(signal,.44,.55))
    return y

def photo_clip(tts):
    y = room(12,8.7)*.92
    for word,at in [('三。',.3),('二。',2.),('一。',4.)]:
        for speaker,offset,rate,amp in [(10,0,1.08,.108),(6,.089,1.03,.026),(21,.15,1.14,.019)]:
            x = stretch(render_speech(tts,word,speaker,.87),rate)
            x = level(band(x,165,4570),amp)
            mix(y,at+offset+rng.uniform(0,.016),soften(x,.46,.50))
    cloth(y,1.35,.39,.012)
    cloth(y,3.05,.65,.016)
    # Two asynchronous shutter curtains followed by a quiet spring return.
    shutter = np.zeros(tick(.42))
    for at,freq,vol in [(0,1140,.33),(.015,1960,.13),(.032,615,.11),(.105,840,.28),(.128,1290,.106),(.187,420,.035)]:
        mix(shutter,at,latch(freq,.009,True)*vol)
    mix(y,5.8,soften(shutter,.42,.32))
    for at,d,g in [(6.56,.42,.032),(6.89,.44,.02),(7.58,.96,.021),(8.60,.34,.011),(9.6,.53,.014)]:
        cloth(y,at,d,g)
    mix(y,7.31,.031*latch(320,.024))
    return y

def applause():
    # Twelve listeners join at different times, each with a distinct hand resonance.
    y = np.zeros(tick(3.52))
    for i in range(12):
        fundamental = rng.uniform(680,1420)
        time = .094 if i==0 else rng.uniform(.20,.71)
        period = rng.uniform(.22,.39)
        until = rng.uniform(2.03,3.03)
        loud = rng.uniform(.16,.38)
        while time < until:
            t = axis(.132)
            f = fundamental*rng.uniform(.88,1.12)
            noise = air(t,f*.7,f*1.7)*.84+air(t,1900,6250)*.52
            clap = noise*np.exp(-t/rng.uniform(.007,.016))
            clap += .46*np.sin(TAU*f*t)*np.exp(-t/.0025)
            clap += .30*np.roll(clap,tick(rng.uniform(.002,.005)))
            mix(y,time,taper(clap,.0005,.008)*loud*rng.uniform(.56,1.04))
            time += period*rng.uniform(.87,1.13)
    y = soften(band(y,255,3670),.52,.71)[:tick(3.52)]
    return level(y,.067)+.56*room(3.52,2.47)

def intercom(tts,hello=False):
    text='有人在吗？' if hello else '我看见你们了。'
    x=stretch(render_speech(tts,text,10,1.03),1.01)
    x=band(x,270,3680)
    x=.42*np.tanh(level(x,.155)/.42)
    length=1.2 if hello else 1.5
    if len(x)>tick(length-.25): x=stretch(x,tick(length-.25)/len(x))
    y=room(length,2.2)*.65
    mix(y,.027,.048*latch(1450,.004))
    mix(y,.106,soften(x,.17,.17))
    mix(y,length-.104,.029*latch(1000,.0045))
    return y

def write(name,x):
    x=taper(x,.015,.04)
    x=.90*np.tanh(x/.9)
    assert np.isfinite(x).all() and .009<rms(x)<.19
    target=OUT/(name+'.wav')
    with wave.open(str(target),'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.round(x*32767).astype('<i2').tobytes())
    print('%-10s %5.2fs peak %6.2f dBFS, RMS %6.2f dBFS, %d bytes' %
          (name,len(x)/SR,db(abs(x).max()),db(rms(x)),target.stat().st_size))

def generate(tts):
    OUT.mkdir(parents=True, exist_ok=True)
    write('ambient',room_clip(tts))
    write('crowd',photo_clip(tts))
    write('applause',applause())
    write('talk',intercom(tts))
    write('hello',intercom(tts,True))

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model_directory', type=Path)
    generate(load_tts(parser.parse_args().model_directory))
