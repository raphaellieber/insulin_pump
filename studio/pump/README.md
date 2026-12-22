# Chapter 2 · Pump to cannula

[Watch the 12-second pilot](pump-noam.mp4). It is a standalone review copy outside the live lesson. The camera follows an illustrative gold signal through a generic tubed pump system. The cutaway is schematic. The pulse size and timing do not represent a dose or rate of delivery.

The source is the existing Hebrew narration by Noam (elevenlabs.io) in `public/audio/pump.mp3`. The soundtrack uses a pitch-preserving 1.065× tempo and original synthesized music and sound effects. The MP4 carries optional Hebrew captions from `he.srt`.

For Hebrew retakes, stress the first syllable of קנולה (**KA**-nu-la) both times. The Eleven v3 cues `דרך KÁnula` and `את הַ־KÁnula` worked with Noam. Keep the standard Hebrew spelling on screen.

## Rebuild from the repository root

Use the project's installed npm dependencies for the Rubik font, Python with an OpenGL 3.3 context and FFmpeg with libx264. In a Python virtual environment run

```sh
python -m pip install moderngl numpy pillow fonttools brotli
python studio/pump/film.py
python studio/pump/sound.py
```

Both scripts accept `--ffmpeg PATH`. The first writes the silent master in `test-results/pump`. The second mixes the sound and captions into `studio/pump/pump-noam.mp4`. Pass `--out PATH` to the second script to keep an alternate export.

For quick lighting and timing checks, render selected frames in seconds with

```sh
python studio/pump/film.py --width 960 --samples 1 --frames 1.5 3.6 5.1 7.8 10.5 11.9
```
