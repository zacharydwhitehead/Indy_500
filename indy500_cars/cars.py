import os
import fitz  # PyMuPDF
from PIL import Image
from rembg import remove

# 1. Load PDF and render at high resolution (300 DPI)
pdf_path = "indy500_cars/spotter_guide.pdf"
output_dir = "indy500_cars"
os.makedirs(output_dir, exist_ok=True)

doc = fitz.open(pdf_path)
page = doc[0]
pix = page.get_pixmap(dpi=300)
full_img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)

W, H = full_img.size

# 2. Drivers in exact grid order (Left-to-Right, Top-to-Bottom)
drivers = [
    ("02", "josef_newgarden"), ("03", "scott_mclaughlin"), ("04", "caio_collet"), ("05", "pato_oward"),
    ("06", "helio_castroneves"), ("06_siegel", "nolan_siegel"), ("07", "christian_lundgaard"), ("08", "kyffin_simpson"),
    ("09", "scott_dixon"), ("10", "alex_palou"), ("11", "katherine_legge"), ("12", "david_malukas"),
    ("14", "santino_ferrucci"), ("15", "graham_rahal"), ("18", "romain_grosjean"), ("19", "dennis_hauger"),
    ("20", "alexander_rossi"), ("21", "christian_rasmussen"), ("23", "conor_daly"), ("24", "jack_harvey"),
    ("26", "will_power"), ("27", "kyle_kirkwood"), ("28", "marcus_ericsson"), ("31", "ryan_hunter_reay"),
    ("33", "ed_carpenter"), ("45", "louis_foster"), ("47", "mick_schumacher"), ("51", "jacob_abel"),
    ("60", "felix_rosenqvist"), ("66", "marcus_armstrong"), ("75", "takuma_sato"), ("76", "rinus_veekay"),
    ("77", "sting_ray_robb")
]

# 3. Grid coordinates (normalized percentages of page dimensions)
# Tuned to isolate each car and exclude the frequency numbers & driver name below it
cols = [
    (0.035, 0.255),
    (0.275, 0.495),
    (0.515, 0.735),
    (0.755, 0.975),
]

rows = [
    (0.145, 0.215),  # Row 1
    (0.240, 0.310),  # Row 2
    (0.335, 0.405),  # Row 3
    (0.430, 0.500),  # Row 4
    (0.525, 0.595),  # Row 5
    (0.620, 0.690),  # Row 6
    (0.715, 0.785),  # Row 7
    (0.810, 0.880),  # Row 8
    (0.905, 0.975),  # Row 9 (only 1 car: #77)
]

# 4. Crop, remove background, trim empty margins, and save
idx = 0
for r_idx, (y1_pct, y2_pct) in enumerate(rows):
    for c_idx, (x1_pct, x2_pct) in enumerate(cols):
        if idx >= len(drivers):
            break

        car_num, driver_name = drivers[idx]
        idx += 1

        # Crop cell
        box = (
            int(W * x1_pct),
            int(H * y1_pct),
            int(W * x2_pct),
            int(H * y2_pct)
        )
        cropped = full_img.crop(box)

        # Remove background (returns RGBA PNG)
        cutout = remove(cropped)

        # Tightly crop to non-transparent pixels so every car has clean edges
        bbox = cutout.getbbox()
        if bbox:
            cutout = cutout.crop(bbox)

        # Save transparent PNG
        png_path = os.path.join(output_dir, f"{car_num}_{driver_name}.png")
        cutout.save(png_path, "PNG")

        # Optional: Uncomment below if you strictly need white-background JPGs
        # jpg_bg = Image.new("RGB", cutout.size, (255, 255, 255))
        # jpg_bg.paste(cutout, mask=cutout.split()[3])
        # jpg_bg.save(os.path.join(output_dir, f"{car_num}_{driver_name}.jpg"), "JPEG", quality=95)

        print(f"Saved {png_path}")

print("Done! All 33 cars extracted.")
