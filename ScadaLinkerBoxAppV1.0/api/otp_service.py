import random

class OTPService:
    def __init__(self):
        self.otp_store = {}

    def generate_otp(self, license_key):
        otp = random.randint(100000, 999999)
        self.otp_store[license_key] = otp
        return otp

    def validate_otp(self, license_key, otp):
        return self.otp_store.get(license_key) == otp