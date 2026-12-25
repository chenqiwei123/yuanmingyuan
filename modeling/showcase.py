"""Encode the 24 fps gameplay frames captured by node qa/showcase.cjs film."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
folder=Path(__file__).resolve().parent.parent/'qa'/'v4'
frames=[folder/'frames'/f'{i:03}.jpg' for i in range(288)]
assert all(f.is_file() for f in frames)
seq=scene.sequence_editor_create()
strip=seq.strips.new_image('游园',str(frames[0]),1,1)
for f in frames[1:]:
    strip.elements.append(f.name)
strip.frame_final_duration=len(frames)
scene.frame_start=1
scene.frame_end=len(frames)
scene.view_settings.view_transform='Standard'
scene.view_settings.look='None'
render=scene.render
render.fps=24
render.resolution_x,render.resolution_y=1280,720
render.resolution_percentage=100
render.use_sequencer=True
if hasattr(render.image_settings,'media_type'):
    render.image_settings.media_type='VIDEO'
render.image_settings.file_format='FFMPEG'
render.ffmpeg.format='MPEG4'
render.ffmpeg.codec='H264'
render.ffmpeg.constant_rate_factor='HIGH'
render.ffmpeg.ffmpeg_preset='GOOD'
render.ffmpeg.audio_codec='NONE'
render.filepath=str(folder/'游园实机.mp4')
bpy.ops.render.render(animation=True)
