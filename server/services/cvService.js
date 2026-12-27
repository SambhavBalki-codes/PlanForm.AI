import axios from "axios";
import fs from "fs";
import FormData from "form-data";

const CV_URL = process.env.CV_SERVICE_URL || "http://localhost:8000";

export const parseFloorPlanWithCV = async (filePath) => {
  const formData = new FormData();
  formData.append("file", fs.createReadStream(filePath));

  const response = await axios.post(`${CV_URL}/parse-floorplan`, formData, {
    headers: { ...formData.getHeaders(), "x-api-key": process.env.CV_API_KEY || "" },
    timeout: 120000,
  });
  if (process.env.CV_SERVICE_URL) response.data.coordinateImagePath = ""; return response.data;
};