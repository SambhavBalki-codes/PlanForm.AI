import hmac
import os
import shutil
import tempfile

from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from parser.preprocess import process_floorplan

app = FastAPI()


@app.post("/parse-floorplan")
async def parse_floorplan(file: UploadFile = File(...), x_api_key: str = Header("")):
    key = os.getenv("CV_API_KEY")
    if key and not hmac.compare_digest(x_api_key.encode(), key.encode()):
        raise HTTPException(status_code=401, detail="Not allowed")

    suffix = os.path.splitext(file.filename or "")[1]

    # The folder and the image in it are deleted when this block ends
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "plan" + suffix)
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return process_floorplan(path)