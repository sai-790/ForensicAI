const fs = require("fs");
const path = require("path");

const extractMetadata = async (file) => {
  const stats = await fs.promises.stat(file.path);

  return {
    originalName: file.originalname,
    extension: path.extname(file.originalname),
    mimeType: file.mimetype,
    sizeInBytes: stats.size,
    sizeInKB: Number((stats.size / 1024).toFixed(2)),
    createdTime: stats.birthtime,
    modifiedTime: stats.mtime,
    extractedAt: new Date()
  };
};

module.exports = extractMetadata;