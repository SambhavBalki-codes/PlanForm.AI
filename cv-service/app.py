import os
import shutil
import tempfile

from fastapi import FastAPI, UploadFile, File
from parser.preprocess import process_floorplan

app = FastAPI()


@app.post("/parse-floorplan")
async def parse_floorplan(file: UploadFile = File(...)):
    suffix = os.path.splitext(file.filename or "")[1]

    # The folder and the image in it are deleted when this block ends
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "plan" + suffix)
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return process_floorplan(path)