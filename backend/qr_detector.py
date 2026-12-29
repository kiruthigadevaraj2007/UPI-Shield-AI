import cv2
from pyzbar.pyzbar import decode


def detect_qr(image_path):

    image = cv2.imread(image_path)

    if image is None:
        print("Image could not be loaded")
        return None

    # First decode the QR image
    decoded_objects = decode(image)

    if not decoded_objects:
        print("No QR code found")
        return None

    if len(decoded_objects) > 1:
        print("Multiple QR codes found")
        return None

    qr_data = decoded_objects[0].data.decode("utf-8")

    return qr_data


if __name__ == "__main__":
    print("QR Detector Ready!")