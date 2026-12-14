import os
from PIL import Image

input_dir = "indy500_cars"
output_dir = "indy500_cars_uniform"
os.makedirs(output_dir, exist_ok=True)

# 1. Find the largest width and height across all 33 cutouts
png_files = [f for f in os.listdir(input_dir) if f.lower().endswith(".png")]
images = [(f, Image.open(os.path.join(input_dir, f)).convert("RGBA")) for f in png_files]

max_w = max(img.width for _, img in images)
max_h = max(img.height for _, img in images)

# Optional breathing room around edges (in pixels)
pad = 12
canvas_w = max_w + (pad * 2)
canvas_h = max_h + (pad * 2)

# 2. Place every car onto an identical transparent canvas
for filename, img in images:
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    
    # Center horizontally, align tires to the same bottom baseline
    x = (canvas_w - img.width) // 2
    y = canvas_h - pad - img.height
    
    canvas.paste(img, (x, y), img)
    canvas.save(os.path.join(output_dir, filename), "PNG")

print(f"Done! Saved {len(images)} uniform PNGs ({canvas_w}x{canvas_h}px) to '{output_dir}/'.")
