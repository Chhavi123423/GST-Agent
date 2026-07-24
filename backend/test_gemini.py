"""Test generation with gemini-2.5-flash and gemini-3.5-flash."""
import os
from dotenv import load_dotenv
load_dotenv()

import google.generativeai as genai
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

models_to_try = [
    "gemini-2.5-flash",
    "gemini-3.5-flash",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite"
]

for model_name in models_to_try:
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Say 'OK' and nothing else.")
        print(f"SUCCESS: {model_name} -> {response.text.strip()}")
        break
    except Exception as e:
        print(f"FAIL: {model_name} -> {str(e)[:120]}")
