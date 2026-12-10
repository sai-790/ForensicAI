
from PIL import Image, ExifTags
from pathlib import Path


def analyze_image(file_path):
    try:
        with Image.open(file_path) as image:
            width, height = image.size

            exif_data = {}

            for tag_id, value in image.getexif().items():
                tag_name = ExifTags.TAGS.get(
                    tag_id, str(tag_id)
                )

                exif_data[tag_name] = str(value)

            return {
                "success": True,
                "file_name": Path(file_path).name,
                "image_format": image.format,
                "width": width,
                "height": height,
                "resolution": f"{width} x {height}",
                "color_mode": image.mode,
                "megapixels": round(
                    (width * height) / 1000000, 2
                ),
                "camera_make": exif_data.get(
                    "Make", "Not Available"
                ),
                "camera_model": exif_data.get(
                    "Model", "Not Available"
                ),
                "capture_date": exif_data.get(
                    "DateTimeOriginal", "Not Available"
                ),
                "software": exif_data.get(
                    "Software", "Not Available"
                ),
                "exif_available": bool(exif_data),
                "exif_metadata": exif_data
            }

    except Exception as error:
        return {
            "success": False,
            "error": str(error)
        }
