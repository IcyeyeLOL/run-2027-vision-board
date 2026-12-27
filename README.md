# Run 2027 Vision Board

A four-panel animated vision board with sequential lighting, bouncing photo cards, and animated effects.

![Animated vision board](out/run-2027.gif)

## Build

Install Python 3, Pillow and NumPy. FFmpeg is optional and enables MP4 export.

~~~powershell
python -m pip install pillow numpy
python build.py
~~~

The script writes the looping GIF, a full-resolution cover, and an MP4 when FFmpeg is available to `out/`. It also saves inspection frames in `out/checks/`.

The source artwork and supplied cards are in `art.png` and `assets/`.
