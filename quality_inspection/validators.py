import os
from PIL import Image, UnidentifiedImageError

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MiB
MIN_DIMENSION = 64
MAX_DIMENSION = 4096
ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png'}
ALLOWED_FORMATS = {'JPEG', 'PNG'}


class ImageValidationError(Exception):
    """Custom readable error for image validation failures."""
    pass


def validate_image_file(file_obj):
    """
    Strict validation of uploaded image files.
    Ensures:
      - File size <= 5 MiB
      - Extension is .jpg, .jpeg, or .png
      - Decodes correctly using Pillow
      - Format is actual JPEG or PNG (prevents forged extensions)
      - Image is not truncated/corrupt
      - Dimensions are between 64x64 and 4096x4096 pixels inclusive
    Returns:
      tuple: (width, height, format_name)
    Raises:
      ImageValidationError with human-readable error description
    """
    # 1. Size check
    file_size = getattr(file_obj, 'size', None)
    if file_size is None or file_size == 0:
        try:
            pos = file_obj.tell()
            file_obj.seek(0, os.SEEK_END)
            file_size = file_obj.tell()
            file_obj.seek(pos)
        except Exception:
            file_size = 0

    if file_size <= 0:
        raise ImageValidationError("The uploaded file is empty (0 bytes).")

    if file_size > MAX_FILE_SIZE_BYTES:
        size_mb = file_size / (1024 * 1024)
        raise ImageValidationError(
            f"File size ({size_mb:.2f} MiB) exceeds the maximum allowed limit of 5.0 MiB."
        )

    # 2. Extension check
    filename = getattr(file_obj, 'name', '')
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ImageValidationError(
            f"Unsupported file extension '{ext}'. Only .jpg, .jpeg, and .png files are accepted."
        )

    # 3. Content and Integrity check using Pillow
    try:
        file_obj.seek(0)
        # First pass: identify and verify structure
        img = Image.open(file_obj)
        img_format = img.format
        if img_format not in ALLOWED_FORMATS:
            raise ImageValidationError(
                f"Unsupported image format '{img_format}'. Only genuine JPEG and PNG images are allowed."
            )
        img.verify()
    except UnidentifiedImageError:
        raise ImageValidationError(
            "Corrupted or invalid image: unable to identify image stream. File is corrupted or not a valid image."
        )
    except (OSError, SyntaxError) as e:
        raise ImageValidationError(f"Corrupted image: The image data is corrupted or truncated ({str(e)}).")
    except Exception as e:
        if isinstance(e, ImageValidationError):
            raise
        raise ImageValidationError(f"Corrupted image: Verification failed ({str(e)}).")

    # 4. Dimension check (must reopen after verify())
    try:
        file_obj.seek(0)
        with Image.open(file_obj) as img_check:
            width, height = img_check.size

            if width < MIN_DIMENSION or height < MIN_DIMENSION:
                raise ImageValidationError(
                    f"Image dimensions ({width}x{height}) are smaller than the minimum required {MIN_DIMENSION}x{MIN_DIMENSION} pixels."
                )

            if width > MAX_DIMENSION or height > MAX_DIMENSION:
                raise ImageValidationError(
                    f"Image dimensions ({width}x{height}) exceed the maximum allowed {MAX_DIMENSION}x{MAX_DIMENSION} pixels."
                )

            # Ensure we can load raw pixels (detects bitstream corruption)
            img_check.load()
    except UnidentifiedImageError:
        raise ImageValidationError("Corrupted or invalid image: unable to load image data.")
    except (OSError, SyntaxError) as e:
        raise ImageValidationError(f"Corrupted image: Image stream failed during decode ({str(e)}).")
    except Exception as e:
        if isinstance(e, ImageValidationError):
            raise
        raise ImageValidationError(f"Failed to decode image data: {str(e)}")
    finally:
        file_obj.seek(0)

    return width, height, img_format
